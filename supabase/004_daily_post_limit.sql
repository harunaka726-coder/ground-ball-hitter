-- 004: Enforce a server-side limit of 20 posts per user per day (UTC).
-- Uses created_at (server timestamp) so users cannot bypass it via collected_at.
-- Run this in Supabase SQL Editor.

create or replace function public.enforce_daily_post_limit()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  recent_count integer;
begin
  select count(*) into recent_count
  from public.posts
  where author_id = new.author_id
    and created_at >= now() - interval '24 hours';

  if recent_count >= 20 then
    raise exception 'DAILY_POST_LIMIT_REACHED' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_daily_post_limit on public.posts;
create trigger trg_enforce_daily_post_limit
  before insert on public.posts
  for each row execute procedure public.enforce_daily_post_limit();
