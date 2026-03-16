-- 1. Profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  created_at timestamptz default now() not null
);

-- 2. Habits table
create table public.habits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  color text default '#3b82f6' not null,
  created_at timestamptz default now() not null
);

-- 3. Habit completions table
create table public.habit_completions (
  id uuid default gen_random_uuid() primary key,
  habit_id uuid references public.habits(id) on delete cascade not null,
  date date not null,
  created_at timestamptz default now() not null,
  unique(habit_id, date)
);

-- 4. Indexes
create index idx_habits_user_id on public.habits(user_id);
create index idx_completions_habit_id on public.habit_completions(habit_id);
create index idx_completions_date on public.habit_completions(date);

-- 5. Row Level Security
alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can view own habits"
  on public.habits for select using (auth.uid() = user_id);

create policy "Users can create own habits"
  on public.habits for insert with check (auth.uid() = user_id);

create policy "Users can delete own habits"
  on public.habits for delete using (auth.uid() = user_id);

create policy "Users can view own completions"
  on public.habit_completions for select
  using (habit_id in (select id from public.habits where user_id = auth.uid()));

create policy "Users can create own completions"
  on public.habit_completions for insert
  with check (habit_id in (select id from public.habits where user_id = auth.uid()));

create policy "Users can delete own completions"
  on public.habit_completions for delete
  using (habit_id in (select id from public.habits where user_id = auth.uid()));

-- 6. Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
