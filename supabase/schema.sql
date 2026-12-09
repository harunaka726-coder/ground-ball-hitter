-- Ground-ball Hitter — Supabase schema, RLS, and Storage
-- Run once in Supabase SQL Editor.

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text unique not null,
  name text not null,
  avatar_color text not null default '#556B2F',
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are publicly readable"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  base_name text;
  gen_handle text;
begin
  base_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(coalesce(new.email, 'user'), '@', 1)
  );
  gen_handle := lower(regexp_replace(base_name, '[^a-zA-Z0-9_]', '', 'g'));
  if length(gen_handle) < 3 then
    gen_handle := 'u_' || substr(replace(new.id::text, '-', ''), 1, 8);
  else
    gen_handle := substr(gen_handle, 1, 16) || '_' || substr(replace(new.id::text, '-', ''), 1, 4);
  end if;

  insert into public.profiles (id, handle, name, avatar_url)
  values (
    new.id,
    gen_handle,
    coalesce(nullif(base_name, ''), 'User'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Posts (ground specimens)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  image_url text not null,
  texture text not null,
  dominant text not null,
  accent text not null,
  hue smallint not null,
  lightness smallint not null,
  collected_at timestamptz not null default now(),
  location text,
  memo text,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy "Posts are publicly readable"
  on public.posts for select using (true);

create policy "Authenticated users can create posts"
  on public.posts for insert with check (auth.uid() = author_id);

create policy "Authors can delete own posts"
  on public.posts for delete using (auth.uid() = author_id);

-- 3. Likes
create table if not exists public.likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

alter table public.likes enable row level security;

create policy "Likes are publicly readable"
  on public.likes for select using (true);

create policy "Users can like as themselves"
  on public.likes for insert with check (auth.uid() = user_id);

create policy "Users can unlike own likes"
  on public.likes for delete using (auth.uid() = user_id);

-- 4. Saves
create table if not exists public.saves (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

alter table public.saves enable row level security;

create policy "Users can read own saves"
  on public.saves for select using (auth.uid() = user_id);

create policy "Users can save posts"
  on public.saves for insert with check (auth.uid() = user_id);

create policy "Users can unsave posts"
  on public.saves for delete using (auth.uid() = user_id);

-- 5. Comments
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

alter table public.comments enable row level security;

create policy "Comments are publicly readable"
  on public.comments for select using (true);

create policy "Users can comment as themselves"
  on public.comments for insert with check (auth.uid() = author_id);

create policy "Users can delete own comments"
  on public.comments for delete using (auth.uid() = author_id);

-- 6. Follows
create table if not exists public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

alter table public.follows enable row level security;

create policy "Follows are publicly readable"
  on public.follows for select using (true);

create policy "Users can follow as themselves"
  on public.follows for insert with check (auth.uid() = follower_id);

create policy "Users can unfollow"
  on public.follows for delete using (auth.uid() = follower_id);

-- 7. Hidden posts & Blocks
create table if not exists public.hidden_posts (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

alter table public.hidden_posts enable row level security;

create policy "Users manage own hidden posts"
  on public.hidden_posts for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);

alter table public.blocks enable row level security;

create policy "Users manage own blocks"
  on public.blocks for all using (auth.uid() = blocker_id)
  with check (auth.uid() = blocker_id);

-- 8. Storage bucket for ground images
insert into storage.buckets (id, name, public, file_size_limit)
values ('ground-images', 'ground-images', true, 5242880)
on conflict (id) do nothing;

create policy "Ground images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'ground-images');

-- Uploads live at "<user_id>/<post_id>.jpg" (see 002_storage_policies.sql)
create policy "Users can upload ground images to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'ground-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own ground images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'ground-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
