-- Coach Environ: complete the data model for coach-owned learning spaces and platform oversight.
-- Payment links are configurable per coach/plan. A URL visit is never treated as proof of payment.

alter table public.coach_profiles
  add column if not exists training_domain text,
  add column if not exists training_description text,
  add column if not exists welcome_message text,
  add column if not exists payment_url text,
  add column if not exists payment_instructions text,
  add column if not exists contact_email text;

alter table public.access_plans
  add column if not exists payment_url text,
  add column if not exists payment_instructions text,
  add column if not exists access_scope text not null default 'platform'
    check (access_scope in ('platform','single_course'));

alter table public.assignments
  add column if not exists assessment_type text not null default 'exercise'
    check (assessment_type in ('question','exercise','quiz','exam')),
  add column if not exists max_score numeric(8,2),
  add column if not exists allow_late_submission boolean not null default false;

create table if not exists public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  prompt text not null,
  question_type text not null default 'long_text'
    check (question_type in ('long_text','short_text','single_choice','multiple_choice','true_false')),
  options jsonb not null default '[]'::jsonb,
  points numeric(8,2) not null default 1 check (points > 0),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.assessment_answer_keys (
  question_id uuid primary key references public.assessment_questions(id) on delete cascade,
  correct_answer jsonb not null,
  explanation text,
  updated_at timestamptz not null default now()
);
create table if not exists public.assessment_responses (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.assessment_questions(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  answer jsonb not null,
  is_correct boolean,
  score numeric(8,2),
  submitted_at timestamptz not null default now(),
  unique(question_id, learner_id)
);
create table if not exists public.platform_payments (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coach_profiles(user_id) on delete restrict,
  amount_xof integer not null check (amount_xof >= 0),
  currency text not null default 'XOF',
  provider text not null default 'manual',
  payment_reference text unique,
  status text not null default 'pending'
    check (status in ('pending','submitted','verified','rejected','refunded')),
  period_start timestamptz,
  period_end timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.platform_payment_settings (
  id boolean primary key default true check (id = true),
  provider_name text,
  payment_url text,
  payment_instructions text,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
alter table public.assessment_questions enable row level security;
alter table public.assessment_answer_keys enable row level security;
alter table public.assessment_responses enable row level security;
alter table public.platform_payments enable row level security;
alter table public.platform_payment_settings enable row level security;

drop policy if exists assessment_questions_coach_manage on public.assessment_questions;
create policy assessment_questions_coach_manage on public.assessment_questions for all to authenticated
using (exists (select 1 from public.assignments a where a.id=assignment_id and a.coach_id=(select auth.uid())))
with check (exists (select 1 from public.assignments a where a.id=assignment_id and a.coach_id=(select auth.uid())));
drop policy if exists assessment_questions_learner_read on public.assessment_questions;
create policy assessment_questions_learner_read on public.assessment_questions for select to authenticated
using (exists (select 1 from public.assignments a join public.coach_memberships m on m.coach_id=a.coach_id where a.id=assignment_id and m.learner_id=(select auth.uid()) and m.status='active'));
drop policy if exists assessment_answer_keys_coach_manage on public.assessment_answer_keys;
create policy assessment_answer_keys_coach_manage on public.assessment_answer_keys for all to authenticated
using (exists (select 1 from public.assessment_questions q join public.assignments a on a.id=q.assignment_id where q.id=question_id and a.coach_id=(select auth.uid())))
with check (exists (select 1 from public.assessment_questions q join public.assignments a on a.id=q.assignment_id where q.id=question_id and a.coach_id=(select auth.uid())));
drop policy if exists assessment_responses_learner_manage on public.assessment_responses;
create policy assessment_responses_learner_manage on public.assessment_responses for all to authenticated
using (learner_id=(select auth.uid()))
with check (learner_id=(select auth.uid()) and exists (select 1 from public.assessment_questions q join public.assignments a on a.id=q.assignment_id join public.coach_memberships m on m.coach_id=a.coach_id where q.id=question_id and m.learner_id=(select auth.uid()) and m.status='active'));
drop policy if exists assessment_responses_coach_read on public.assessment_responses;
create policy assessment_responses_coach_read on public.assessment_responses for select to authenticated
using (exists (select 1 from public.assessment_questions q join public.assignments a on a.id=q.assignment_id where q.id=question_id and a.coach_id=(select auth.uid())));
drop policy if exists platform_payments_admin_all on public.platform_payments;
create policy platform_payments_admin_all on public.platform_payments for all to authenticated
using (exists (select 1 from public.platform_admins pa where pa.user_id=(select auth.uid())))
with check (exists (select 1 from public.platform_admins pa where pa.user_id=(select auth.uid())));
drop policy if exists platform_payments_coach_read on public.platform_payments;
create policy platform_payments_coach_read on public.platform_payments for select to authenticated using (coach_id=(select auth.uid()));
drop policy if exists platform_payment_settings_admin_all on public.platform_payment_settings;
create policy platform_payment_settings_admin_all on public.platform_payment_settings for all to authenticated
using (exists (select 1 from public.platform_admins pa where pa.user_id=(select auth.uid())))
with check (exists (select 1 from public.platform_admins pa where pa.user_id=(select auth.uid())));

drop policy if exists posts_member_read on public.community_posts;
create policy posts_member_read on public.community_posts for select to authenticated using (
 coach_id=(select auth.uid()) or exists (select 1 from public.coach_memberships m where m.coach_id=community_posts.coach_id and m.learner_id=(select auth.uid()) and m.status='active'));
drop policy if exists posts_member_create on public.community_posts;
create policy posts_member_create on public.community_posts for insert to authenticated with check (
 author_id=(select auth.uid()) and (coach_id=(select auth.uid()) or exists (select 1 from public.coach_memberships m where m.coach_id=community_posts.coach_id and m.learner_id=(select auth.uid()) and m.status='active')));
drop policy if exists announcements_member_read on public.announcements;
create policy announcements_member_read on public.announcements for select to authenticated using (
 coach_id=(select auth.uid()) or exists (select 1 from public.coach_memberships m where m.coach_id=announcements.coach_id and m.learner_id=(select auth.uid()) and m.status='active'));
drop policy if exists assignments_member_read on public.assignments;
create policy assignments_member_read on public.assignments for select to authenticated using (
 coach_id=(select auth.uid()) or exists (select 1 from public.coach_memberships m where m.coach_id=assignments.coach_id and m.learner_id=(select auth.uid()) and m.status='active'));

grant select,insert,update,delete on public.assessment_questions to authenticated;
grant select,insert,update,delete on public.assessment_answer_keys to authenticated;
grant select,insert,update,delete on public.assessment_responses to authenticated;
grant select,insert,update,delete on public.platform_payments to authenticated;
grant select,insert,update,delete on public.platform_payment_settings to authenticated;
