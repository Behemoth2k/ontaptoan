-- MATH QUEST: chạy toàn bộ file này một lần trong Supabase > SQL Editor.

-- Dữ liệu học tập riêng của từng người (chỉ chủ tài khoản đọc/ghi được)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint data_size check (octet_length(data::text) < 3000000)
);

-- Thông tin công khai cho bảng xếp hạng (không có email)
create table if not exists public.scores (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  avatar text not null check (char_length(avatar) <= 8),
  grade int not null check (grade in (10, 11, 12)),
  total_xp int not null default 0 check (total_xp >= 0),
  week_xp int not null default 0 check (week_xp >= 0),
  week_start date not null,
  visible boolean not null default true
);

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = clock_timestamp(); return new; end $$;
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before insert or update on public.profiles for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.scores enable row level security;

drop policy if exists own_profile on public.profiles;
create policy own_profile on public.profiles for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists read_scores on public.scores;
create policy read_scores on public.scores for select to authenticated
  using (visible or (select auth.uid()) = id);
drop policy if exists insert_score on public.scores;
create policy insert_score on public.scores for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists update_score on public.scores;
create policy update_score on public.scores for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

revoke all on public.profiles, public.scores from anon;
grant select, insert, update, delete on public.profiles, public.scores to authenticated;

-- Cho người dùng tự xóa tài khoản của chính mình (dữ liệu xóa theo)
create or replace function public.delete_me() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
