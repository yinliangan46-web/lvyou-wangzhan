-- ============================================================
-- MYL 旅行站 · Supabase 一键补通脚本（幂等，可重复执行）
-- 用法：Supabase 控制台 → SQL Editor → 粘贴本文件全部内容 → Run。
-- 覆盖：评价墙 reviews / 收藏 favorites / 行程 trips / 资料 profiles / 头像桶 avatars
-- 说明：anon=未登录访客角色，authenticated=登录用户角色。
--       42501「permission denied」是表级 GRANT 缺失，本脚本统一补齐。
-- ============================================================

-- ------------------------------------------------------------
-- 1. 评价墙 reviews（公开读、公开写）
-- ------------------------------------------------------------
create table if not exists public.reviews (
    id         bigint generated always as identity primary key,
    name       text        not null check (char_length(name) <= 20),
    dest       text        check (char_length(dest) <= 30),
    rating     int         not null default 5 check (rating between 1 and 5),
    text       text        not null check (char_length(text) <= 300),
    created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

drop policy if exists "reviews_select_public" on public.reviews;
create policy "reviews_select_public" on public.reviews for select using (true);

drop policy if exists "reviews_insert_public" on public.reviews;
create policy "reviews_insert_public" on public.reviews for insert with check (true);

grant select, insert on public.reviews to anon, authenticated;

create index if not exists reviews_created_at_idx on public.reviews (created_at desc);

-- ------------------------------------------------------------
-- 2. 收藏 favorites（按设备维度；登录后随账号设备键同步）
-- ------------------------------------------------------------
create table if not exists public.favorites (
    id         bigint generated always as identity primary key,
    device_key text        not null check (char_length(device_key) <= 64),
    key        text        not null check (char_length(key) <= 64),
    name       text        check (char_length(name) <= 40),
    dest       text        check (char_length(dest) <= 60),
    kind       text        check (kind in ('city', 'province')),
    created_at timestamptz not null default now(),
    unique (device_key, key)
);

alter table public.favorites enable row level security;

drop policy if exists "favorites_select_by_device" on public.favorites;
create policy "favorites_select_by_device" on public.favorites for select using (true);

drop policy if exists "favorites_insert_by_device" on public.favorites;
create policy "favorites_insert_by_device" on public.favorites for insert with check (true);

drop policy if exists "favorites_delete_by_device" on public.favorites;
create policy "favorites_delete_by_device" on public.favorites for delete using (true);

grant select, insert, delete on public.favorites to authenticated;

create index if not exists favorites_device_idx on public.favorites (device_key, created_at desc);

-- ------------------------------------------------------------
-- 3. 行程 trips（仅本人可读写）
-- ------------------------------------------------------------
create table if not exists public.trips (
    id         bigint generated always as identity primary key,
    user_id    uuid        not null,
    title      text        not null check (char_length(title) <= 80),
    prompt     text        check (char_length(prompt) <= 400),
    plan       text,
    updated_at timestamptz not null default now(),
    unique (user_id, title)
);

alter table public.trips enable row level security;

drop policy if exists "trips_select_own" on public.trips;
create policy "trips_select_own" on public.trips for select using (auth.uid() = user_id);

drop policy if exists "trips_insert_own" on public.trips;
create policy "trips_insert_own" on public.trips for insert with check (auth.uid() = user_id);

drop policy if exists "trips_update_own" on public.trips;
create policy "trips_update_own" on public.trips for update using (auth.uid() = user_id);

grant select, insert, update on public.trips to authenticated;

create index if not exists trips_user_updated_idx on public.trips (user_id, updated_at desc);

-- ------------------------------------------------------------
-- 4. 资料 profiles（仅本人可读写；主键为用户 uuid）
-- ------------------------------------------------------------
create table if not exists public.profiles (
    id         uuid primary key,
    email      text,
    avatar_url text,
    updated_at timestamptz not null default now()
);

-- 已存在表时补齐可能缺的列
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists avatar_url text;

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

grant select, insert, update on public.profiles to authenticated;

-- ------------------------------------------------------------
-- 5. 头像存储桶 avatars（公开读，登录用户仅写本人目录 <uid>/）
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects
    for select using (bucket_id = 'avatars');

drop policy if exists "avatars_auth_insert" on storage.objects;
create policy "avatars_auth_insert" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_auth_update" on storage.objects;
create policy "avatars_auth_update" on storage.objects
    for update to authenticated
    using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ------------------------------------------------------------
-- 6. 拾迹集册 stamps（按账号跨设备；仅本人可读写）
--    记录字段：key/city/spot/date；照片存 storage 桶 stamps（见第 7 段）
-- ------------------------------------------------------------
create table if not exists public.stamps (
    id         bigint generated always as identity primary key,
    user_id    uuid        not null references auth.users(id) on delete cascade,
    key        text        not null check (char_length(key) <= 120),
    city       text        check (char_length(city) <= 40),
    spot       text        check (char_length(spot) <= 80),
    date       text        check (char_length(date) <= 20),
    updated_at timestamptz not null default now(),
    unique (user_id, key)
);

alter table public.stamps enable row level security;

drop policy if exists "stamps_select_own" on public.stamps;
create policy "stamps_select_own" on public.stamps for select using (auth.uid() = user_id);

drop policy if exists "stamps_insert_own" on public.stamps;
create policy "stamps_insert_own" on public.stamps for insert with check (auth.uid() = user_id);

drop policy if exists "stamps_update_own" on public.stamps;
create policy "stamps_update_own" on public.stamps for update using (auth.uid() = user_id);

drop policy if exists "stamps_delete_own" on public.stamps;
create policy "stamps_delete_own" on public.stamps for delete using (auth.uid() = user_id);

grant select, insert, update, delete on public.stamps to authenticated;

create index if not exists stamps_user_idx on public.stamps (user_id);

-- ------------------------------------------------------------
-- 7. 集册照片桶 stamps（私有；对象路径 <uid>/<encoded-key>.jpg）
--    登录用户仅能读写自己目录下的对象
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('stamps', 'stamps', false)
on conflict (id) do nothing;

drop policy if exists "stamps_photo_select_own" on storage.objects;
create policy "stamps_photo_select_own" on storage.objects
    for select to authenticated
    using (bucket_id = 'stamps' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "stamps_photo_insert_own" on storage.objects;
create policy "stamps_photo_insert_own" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'stamps' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "stamps_photo_update_own" on storage.objects;
create policy "stamps_photo_update_own" on storage.objects
    for update to authenticated
    using (bucket_id = 'stamps' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "stamps_photo_delete_own" on storage.objects;
create policy "stamps_photo_delete_own" on storage.objects
    for delete to authenticated
    using (bucket_id = 'stamps' and (storage.foldername(name))[1] = auth.uid()::text);

-- ------------------------------------------------------------
-- 8. 收藏 favorites 迁移到账号维度（按 user_id，不再绑本机设备号）
--    老的 device_key 行无法反查到账号，保留不删；新写入一律带 user_id。
-- ------------------------------------------------------------
alter table public.favorites add column if not exists user_id uuid;

drop policy if exists "favorites_select_by_device" on public.favorites;
drop policy if exists "favorites_insert_by_device" on public.favorites;
drop policy if exists "favorites_delete_by_device" on public.favorites;

drop policy if exists "favorites_select_own" on public.favorites;
create policy "favorites_select_own" on public.favorites for select using (auth.uid() = user_id);

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own" on public.favorites for insert with check (auth.uid() = user_id);

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own" on public.favorites for delete using (auth.uid() = user_id);

grant select, insert, delete on public.favorites to authenticated;

-- ============================================================
-- 校验：跑完后可分别执行下面几句，确认不再报 42501：
--   select * from public.reviews limit 1;
--   select * from public.favorites limit 1;
--   select * from public.trips limit 1;
--   select * from public.profiles limit 1;
--   select * from public.stamps limit 1;
-- ============================================================
