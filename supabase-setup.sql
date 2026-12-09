-- Quick Revision: NIAT ID sign-in roster, universities, roles, engagement tracking, MCQ attempts and the admin dashboard views.
--
-- Roles: 'student'; 'admin' sees every university's students on the dashboard but manages nothing;
-- 'super_admin' sees everything and manages universities, students and admins from the dashboard.
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It is safe to run again: it only creates what is missing and replaces the policies, function and views.

create extension if not exists pgcrypto;

/* ------------------------------------------------------------------ profiles */

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null check (char_length(btrim(full_name)) between 1 and 120),
  email       text not null,
  roll_no     text not null check (char_length(btrim(roll_no)) between 1 and 40),
  university  text,
  college     text,
  batch       text,
  section     text,
  role        text not null default 'student' check (role in ('student', 'admin', 'super_admin')),
  created_at  timestamptz not null default now(),
  constraint profiles_university_roll_no_key unique (university, roll_no)
);

-- Sign-up asks for a batch year (e.g. 2025) instead of a college. For a project made before that change,
-- add the column and let college be empty. "NIAT ID" on the site is stored in roll_no.
alter table public.profiles add column if not exists batch text;
alter table public.profiles alter column college drop not null;
-- A student may have no university (the roster's university is optional).
alter table public.profiles alter column university drop not null;

-- Projects made before super admins existed only allowed 'student' and 'admin'.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student', 'admin', 'super_admin'));

/* -------------------------------------------------------------- universities */
-- The universities students belong to. The super admin adds, renames and removes them on the dashboard.
-- profiles.university points here, so a rename moves everyone with it and a university in use
-- can't be deleted.

create table if not exists public.universities (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique check (char_length(btrim(name)) between 2 and 120),
  created_at  timestamptz not null default now()
);

insert into public.universities (name) values ('JOY University'), ('Malla Reddy University') on conflict (name) do nothing;
insert into public.universities (name) select distinct university from public.profiles on conflict (name) do nothing;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_university_fkey') then
    alter table public.profiles add constraint profiles_university_fkey
      foreign key (university) references public.universities (name) on update cascade on delete restrict;
  end if;
end;
$$;

/* -------------------------------------------------------------------- roster */
-- The super admin's student list: who may sign in with a NIAT ID. Students don't sign up any more.
-- The first time a student signs in, the server function api/student-login.ts creates their sign-in
-- ("<niat id>@students.quickrevision.app", password = the NIAT ID) and their profiles row from this
-- row, and saves the sign-in's id in user_id.

create table if not exists public.roster (
  id          uuid primary key default gen_random_uuid(),
  niat_id     text not null unique check (niat_id = upper(btrim(niat_id)) and niat_id ~ '^[A-Z0-9-]{3,40}$'),
  full_name   text not null check (char_length(btrim(full_name)) between 1 and 120),
  university  text references public.universities (name) on update cascade on delete restrict,
  college     text,
  section     text,
  batch       text,
  user_id     uuid unique references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.touch_roster()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- University is optional (for rosters made before that changed).
alter table public.roster alter column university drop not null;

drop trigger if exists touch_roster on public.roster;
create trigger touch_roster before update on public.roster
  for each row execute function public.touch_roster();

-- Students who signed up with their email before the roster existed: put them on it, linked to their
-- account, so they keep all their progress when they sign in with their NIAT ID.
insert into public.roster (niat_id, full_name, university, college, section, batch, user_id)
select distinct on (upper(btrim(p.roll_no)))
  upper(btrim(p.roll_no)), p.full_name, p.university, p.college, p.section, p.batch, p.id
from public.profiles p
where p.role = 'student'
  and upper(btrim(p.roll_no)) ~ '^[A-Z0-9-]{3,40}$'
  and not exists (select 1 from public.roster r where r.user_id = p.id)
order by upper(btrim(p.roll_no)), p.created_at
on conflict (niat_id) do nothing;

-- Role checks for the policies below. SECURITY DEFINER so they can read profiles without the
-- profiles policy calling itself.

-- An admin or a super admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'));
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'super_admin');
$$;

-- May the signed-in user see this person's profile and numbers? Themselves always; an admin or a
-- super admin everyone, in every university.
create or replace function public.can_view(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select target = auth.uid() or exists (
    select 1 from public.profiles me
    where me.id = auth.uid()
      and me.role in ('admin', 'super_admin')
  );
$$;

-- Only a super admin changes a role or a university. The SQL editor (no signed-in user) can do anything, to make the first super admin.
-- There must always be one super admin left.
create or replace function public.protect_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'The profile id can''t change' using errcode = '42501';
  end if;
  if auth.uid() is not null and not public.is_super_admin() then
    if new.role is distinct from old.role then
      raise exception 'Only a super admin can change a role' using errcode = '42501';
    end if;
    if new.university is distinct from old.university then
      raise exception 'Only a super admin can change a university' using errcode = '42501';
    end if;
  end if;
  if old.role = 'super_admin' and new.role <> 'super_admin'
     and not exists (select 1 from public.profiles where role = 'super_admin' and id <> old.id) then
    raise exception 'There must be at least one super admin' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

/* ------------------------------------------------------------- view_sessions */

create table if not exists public.view_sessions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id      text not null,
  topic_id        text not null,
  concept_id      text,
  page_path       text not null,
  started_at      timestamptz not null default now(),
  last_seen_at    timestamptz not null default now(),
  active_seconds  integer not null default 0 check (active_seconds between 0 and 14400)
);
create index if not exists view_sessions_user_idx on public.view_sessions (user_id);
create index if not exists view_sessions_started_idx on public.view_sessions (started_at);

/* -------------------------------------------------------------- mcq_attempts */

create table if not exists public.mcq_attempts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id    text not null,
  topic_id      text not null,
  concept_id    text,
  question_key  text not null,
  chosen        text not null,
  is_correct    boolean not null,
  created_at    timestamptz not null default now(),
  constraint mcq_attempts_user_id_question_key_key unique (user_id, question_key)
);
create index if not exists mcq_attempts_created_idx on public.mcq_attempts (created_at);

/* ------------------------------------------------------------- help_requests */

create table if not exists public.help_requests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id  text not null,
  topic_id    text not null,
  concept_id  text,
  page_path   text not null,
  message     text not null check (char_length(btrim(message)) between 3 and 1000),
  status      text not null default 'open' check (status in ('open', 'resolved')),
  created_at  timestamptz not null default now()
);
create index if not exists help_requests_user_idx on public.help_requests (user_id);
create index if not exists help_requests_created_idx on public.help_requests (created_at);

/* ------------------------------------------------------ row level security */

alter table public.profiles      enable row level security;
alter table public.view_sessions enable row level security;
alter table public.mcq_attempts  enable row level security;
alter table public.help_requests enable row level security;
alter table public.universities  enable row level security;

-- universities: anyone can read the list (the sign-up page shows it before sign-in); only a super admin changes it.
drop policy if exists "universities read"   on public.universities;
drop policy if exists "universities insert" on public.universities;
drop policy if exists "universities update" on public.universities;
drop policy if exists "universities delete" on public.universities;
create policy "universities read"   on public.universities for select to anon, authenticated using (true);
create policy "universities insert" on public.universities for insert to authenticated with check (public.is_super_admin());
create policy "universities update" on public.universities for update to authenticated using (public.is_super_admin()) with check (public.is_super_admin());
create policy "universities delete" on public.universities for delete to authenticated using (public.is_super_admin());

-- roster: admins read it; only a super admin changes it. Signed-out visitors can't read it at all (the
-- sign-in function reads it on the server).
alter table public.roster enable row level security;
drop policy if exists "roster read"   on public.roster;
drop policy if exists "roster insert" on public.roster;
drop policy if exists "roster update" on public.roster;
drop policy if exists "roster delete" on public.roster;
create policy "roster read"   on public.roster for select to authenticated using (public.is_admin());
create policy "roster insert" on public.roster for insert to authenticated with check (public.is_super_admin());
create policy "roster update" on public.roster for update to authenticated using (public.is_super_admin()) with check (public.is_super_admin());
create policy "roster delete" on public.roster for delete to authenticated using (public.is_super_admin());
grant select, insert, update, delete on public.roster to authenticated;
revoke all on public.roster from anon;

-- profiles: students see and edit only their own row. Their row is made by the sign-in function from the
-- roster, so students can't create one themselves any more. Admins see everyone; only a super admin adds
-- and edits other people.
drop policy if exists "profiles read"   on public.profiles;
drop policy if exists "profiles insert" on public.profiles;
drop policy if exists "profiles update" on public.profiles;
create policy "profiles read"   on public.profiles for select to authenticated using (public.can_view(id));
create policy "profiles insert" on public.profiles for insert to authenticated
  with check (public.is_super_admin());
create policy "profiles update" on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_super_admin()) with check (id = auth.uid() or public.is_super_admin());

-- view_sessions: students add and update their own rows; admins read everyone's rows.
drop policy if exists "sessions read"   on public.view_sessions;
drop policy if exists "sessions insert" on public.view_sessions;
drop policy if exists "sessions update" on public.view_sessions;
create policy "sessions read"   on public.view_sessions for select to authenticated using (public.can_view(user_id));
create policy "sessions insert" on public.view_sessions for insert to authenticated with check (user_id = auth.uid());
create policy "sessions update" on public.view_sessions for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- mcq_attempts: one insert per question (the unique key), never updated.
drop policy if exists "attempts read"   on public.mcq_attempts;
drop policy if exists "attempts insert" on public.mcq_attempts;
create policy "attempts read"   on public.mcq_attempts for select to authenticated using (public.can_view(user_id));
create policy "attempts insert" on public.mcq_attempts for insert to authenticated with check (user_id = auth.uid());

-- help_requests: students send open requests; only admins mark them resolved.
drop policy if exists "help read"   on public.help_requests;
drop policy if exists "help insert" on public.help_requests;
drop policy if exists "help update" on public.help_requests;
create policy "help read"   on public.help_requests for select to authenticated using (public.can_view(user_id));
create policy "help insert" on public.help_requests for insert to authenticated with check (user_id = auth.uid() and status = 'open');
create policy "help update" on public.help_requests for update to authenticated
  using (public.is_admin() and public.can_view(user_id)) with check (public.is_admin() and public.can_view(user_id));

grant select, insert, update on public.profiles, public.view_sessions, public.help_requests to authenticated;
grant select, insert on public.mcq_attempts to authenticated;
grant select on public.universities to anon, authenticated;
grant insert, update, delete on public.universities to authenticated;
grant execute on function public.is_admin(), public.is_super_admin(), public.can_view(uuid) to authenticated;

-- Deleting an account removes the sign-in and, through the foreign keys, the profile and all its
-- activity. Only a super admin can call it, and never on their own account.
create or replace function public.delete_account(target uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Only a super admin can delete accounts' using errcode = '42501';
  end if;
  if target = auth.uid() then
    raise exception 'You can''t delete your own account' using errcode = '42501';
  end if;
  if exists (select 1 from public.profiles where id = target and role = 'super_admin')
     and not exists (select 1 from public.profiles where role = 'super_admin' and id <> target) then
    raise exception 'There must be at least one super admin' using errcode = '42501';
  end if;
  delete from auth.users where id = target;
end;
$$;
revoke execute on function public.delete_account(uuid) from public, anon;
grant execute on function public.delete_account(uuid) to authenticated;

/* ---------------------------------------------------- dashboard views */
-- security_invoker: the views run with the reader's own rights, so the policies above still apply
-- (a student sees only their own numbers; an admin sees everyone).

create or replace view public.student_summary with (security_invoker = true) as
select
  p.id as user_id,
  p.full_name, p.email, p.roll_no, p.university, p.college, p.section, p.created_at,
  coalesce(v.total_seconds, 0)  as total_seconds,
  coalesce(v.topics_viewed, 0)  as topics_viewed,
  v.first_seen,
  v.last_seen,
  coalesce(m.attempts, 0)       as mcq_attempts,
  coalesce(m.correct, 0)        as mcq_correct,
  case when coalesce(m.attempts, 0) > 0 then round(100.0 * m.correct / m.attempts, 1) end as score_pct
from public.profiles p
left join (
  select user_id, sum(active_seconds) as total_seconds, count(distinct topic_id) as topics_viewed,
         min(started_at) as first_seen, max(last_seen_at) as last_seen
  from public.view_sessions group by user_id
) v on v.user_id = p.id
left join (
  select user_id, count(*) as attempts, count(*) filter (where is_correct) as correct
  from public.mcq_attempts group by user_id
) m on m.user_id = p.id
where p.role = 'student';

create or replace view public.topic_summary with (security_invoker = true) as
with activity as (
  select p.university, p.college, s.subject_id, s.topic_id, s.user_id, s.active_seconds as secs, null::boolean as correct
  from public.view_sessions s join public.profiles p on p.id = s.user_id
  where p.role = 'student'
  union all
  select p.university, p.college, a.subject_id, a.topic_id, a.user_id, null, a.is_correct
  from public.mcq_attempts a join public.profiles p on p.id = a.user_id
  where p.role = 'student'
)
select
  university, college, subject_id, topic_id,
  count(distinct user_id) as students,
  round(coalesce(sum(secs), 0)::numeric / nullif(count(distinct user_id) filter (where secs is not null), 0)) as avg_seconds_per_student,
  count(correct) as mcq_attempts,
  round(100.0 * count(*) filter (where correct) / nullif(count(correct), 0), 1) as score_pct
from activity
group by university, college, subject_id, topic_id;

grant select on public.student_summary, public.topic_summary to authenticated;

-- Tell the API about the new tables straight away.
notify pgrst, 'reload schema';

/* ---------------------------------------------------- make a super admin */
-- Run this once with the email of an account you made in Supabase → Authentication → Users (with a
-- profiles row). From then on you add universities, the student roster and admins from the dashboard.
-- update public.profiles set role = 'super_admin' where email = 'you@example.com';
