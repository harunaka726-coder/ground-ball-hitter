-- 003: Table-level privileges for anon and authenticated roles.
-- Row Level Security (RLS) still governs which rows can be read or written.
-- Run this in Supabase SQL Editor.

grant usage on schema public to anon, authenticated;

-- Publicly readable tables
grant select on
  public.profiles,
  public.posts,
  public.likes,
  public.comments,
  public.follows
to anon, authenticated;

-- Authenticated-only tables (RLS restricts to own rows)
grant select on
  public.saves,
  public.hidden_posts,
  public.blocks
to authenticated;

-- Write privileges for signed-in users (RLS restricts to own rows)
grant insert, update, delete on
  public.profiles,
  public.posts,
  public.likes,
  public.saves,
  public.comments,
  public.follows,
  public.hidden_posts,
  public.blocks
to authenticated;
