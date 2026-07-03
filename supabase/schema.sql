-- ============================================================
-- ZiweiKnows v2 — Supabase 数据库 Schema
-- 在 Supabase Dashboard → SQL Editor 中直接粘贴运行
-- ============================================================

-- 启用扩展
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- 1. 用户表（用 Clerk ID 作为外键）
-- ============================================================
create table if not exists public.users (
  id text primary key,                          -- Clerk user_id (user_xxx)
  email text unique,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_seen_at timestamptz default now(),
  metadata jsonb default '{}'::jsonb
);

create index if not exists idx_users_email on public.users(email);
create index if not exists idx_users_last_seen on public.users(last_seen_at desc);

-- 自动更新 updated_at
create or replace function public.tg_set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.tg_set_updated_at();

-- ============================================================
-- 2. 命盘表（用户保存的命盘）
-- ============================================================
create table if not exists public.ziwei_charts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  title text,                                  -- 用户自定义名（"我"/"妈妈"/"朋友A"）
  input jsonb not null,                        -- { date, hour, gender, calendarType }
  chart jsonb not null,                        -- 完整命盘 JSON
  is_public boolean default false,             -- 是否公开分享
  share_slug text unique,                      -- 公开分享的 URL slug
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_charts_user_id on public.ziwei_charts(user_id);
create index if not exists idx_charts_created on public.ziwei_charts(created_at desc);
create index if not exists idx_charts_public on public.ziwei_charts(is_public, share_slug) where is_public = true;

drop trigger if exists trg_charts_updated_at on public.ziwei_charts;
create trigger trg_charts_updated_at
  before update on public.ziwei_charts
  for each row execute function public.tg_set_updated_at();

-- ============================================================
-- 3. 解读历史表
-- ============================================================
create table if not exists public.interpretations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  chart_id uuid references public.ziwei_charts(id) on delete set null,
  depth text not null check (depth in ('brief', 'standard', 'deep')),
  focus text,                                   -- 用户指定关注点
  content text not null,                        -- LLM 输出完整文本
  tokens_input int,
  tokens_output int,
  duration_ms int,                              -- LLM 推理耗时
  model text default 'qwen3:8b',
  is_bookmarked boolean default false,
  created_at timestamptz default now()
);

create index if not exists idx_interp_user_id on public.interpretations(user_id, created_at desc);
create index if not exists idx_interp_chart_id on public.interpretations(chart_id);

-- ============================================================
-- 4. 支付订单表
-- ============================================================
create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  amount_cents int not null,
  currency text default 'cny',
  status text not null check (status in ('pending', 'paid', 'failed', 'refunded')),
  product text not null,                        -- 'standard' / 'deep' 等
  stripe_session_id text unique,
  stripe_payment_intent_id text,
  interpretation_id uuid references public.interpretations(id) on delete set null,
  paid_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists idx_orders_user_id on public.payment_orders(user_id, created_at desc);
create index if not exists idx_orders_status on public.payment_orders(status);

-- ============================================================
-- 5. 反馈表（用户主动反馈 + 自动埋点）
-- ============================================================
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id text references public.users(id) on delete set null,
  type text not null check (type in ('bug', 'feature', 'praise', 'question')),
  message text not null,
  context jsonb,                                -- 上下文（页面、UA、chart_id 等）
  status text default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  assigned_to text,
  resolved_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists idx_feedback_status on public.feedback(status, created_at desc);
create index if not exists idx_feedback_user_id on public.feedback(user_id);

-- ============================================================
-- 6. 事件埋点表（PostHog 数据备份或自托管）
-- ============================================================
create table if not exists public.events (
  id bigserial primary key,
  user_id text references public.users(id) on delete set null,
  event_name text not null,
  properties jsonb default '{}'::jsonb,
  session_id text,
  created_at timestamptz default now()
);

create index if not exists idx_events_user_time on public.events(user_id, created_at desc);
create index if not exists idx_events_name_time on public.events(event_name, created_at desc);

-- ============================================================
-- 7. RLS（Row Level Security）
-- ============================================================

-- 启用 RLS
alter table public.users enable row level security;
alter table public.ziwei_charts enable row level security;
alter table public.interpretations enable row level security;
alter table public.payment_orders enable row level security;
alter table public.feedback enable row level security;
alter table public.events enable row level security;

-- users: 用户只能看/改自己的
drop policy if exists users_self_select on public.users;
create policy users_self_select on public.users for select using (id = auth.jwt() ->> 'sub');

drop policy if exists users_self_update on public.users;
create policy users_self_update on public.users for update using (id = auth.jwt() ->> 'sub');

drop policy if exists users_self_insert on public.users;
create policy users_self_insert on public.users for insert with check (id = auth.jwt() ->> 'sub');

-- ziwei_charts: 用户只能看/改自己的；公开的命盘所有人可看
drop policy if exists charts_self_select on public.ziwei_charts;
create policy charts_self_select on public.ziwei_charts for select using (
  user_id = auth.jwt() ->> 'sub' or is_public = true
);

drop policy if exists charts_self_modify on public.ziwei_charts;
create policy charts_self_modify on public.ziwei_charts for all using (user_id = auth.jwt() ->> 'sub');

-- interpretations: 用户只能看/改自己的
drop policy if exists interp_self_select on public.interpretations;
create policy interp_self_select on public.interpretations for select using (user_id = auth.jwt() ->> 'sub');

drop policy if exists interp_self_insert on public.interpretations;
create policy interp_self_insert on public.interpretations for insert with check (user_id = auth.jwt() ->> 'sub');

-- payment_orders: 用户只能看自己的
drop policy if exists orders_self_select on public.payment_orders;
create policy orders_self_select on public.payment_orders for select using (user_id = auth.jwt() ->> 'sub');

-- feedback: 用户能创建 + 看自己的
drop policy if exists feedback_self_select on public.feedback;
create policy feedback_self_select on public.feedback for select using (
  user_id = auth.jwt() ->> 'sub' or user_id is null
);

drop policy if exists feedback_self_insert on public.feedback;
create policy feedback_self_insert on public.feedback for insert with check (true);

-- events: 用户能创建自己的
drop policy if exists events_self_insert on public.events;
create policy events_self_insert on public.events for insert with check (
  user_id = auth.jwt() ->> 'sub' or user_id is null
);

-- ============================================================
-- 8. 辅助视图：用户活跃度
-- ============================================================
create or replace view public.user_stats as
select
  u.id,
  u.email,
  u.display_name,
  u.created_at as registered_at,
  u.last_seen_at,
  coalesce(c.chart_count, 0) as chart_count,
  coalesce(i.interp_count, 0) as interp_count,
  coalesce(o.total_spent_cents, 0) as total_spent_cents
from public.users u
left join (
  select user_id, count(*) as chart_count
  from public.ziwei_charts
  group by user_id
) c on c.user_id = u.id
left join (
  select user_id, count(*) as interp_count
  from public.interpretations
  group by user_id
) i on i.user_id = u.id
left join (
  select user_id, sum(amount_cents) as total_spent_cents
  from public.payment_orders
  where status = 'paid'
  group by user_id
) o on o.user_id = u.id;

-- ============================================================
-- 完成
-- ============================================================
-- 验证：
-- select table_name from information_schema.tables where table_schema = 'public' order by table_name;
-- 应该看到 6 张表 + 1 个视图

-- 测试数据（可选，部署后立即删除）：
-- insert into public.users (id, email, display_name) values ('user_test_1', 'test@example.com', 'Test User');