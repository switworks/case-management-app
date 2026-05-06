-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. profiles table (User Table)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text
);

-- Set up Row Level Security (RLS) for profiles
alter table profiles enable row level security;
create policy "Users can view their own profile." on profiles for select using (auth.uid() = id);
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);
create policy "Users can update their own profile." on profiles for update using (auth.uid() = id);

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- Trigger to automatically create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. clients table (대상자)
create type client_status as enum ('active', 'closed');

create table clients (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  birth_date date,
  phone text,
  status client_status default 'active' not null,
  notes text
);

-- Set up RLS for clients
alter table clients enable row level security;
create policy "Users can view their own clients." on clients for select using (auth.uid() = user_id);
create policy "Users can insert their own clients." on clients for insert with check (auth.uid() = user_id);
create policy "Users can update their own clients." on clients for update using (auth.uid() = user_id);
create policy "Users can delete their own clients." on clients for delete using (auth.uid() = user_id);


-- 3. counseling_logs table (상담일지)
create type log_type as enum ('office', 'home', 'phone', 'etc');

create table counseling_logs (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references profiles(id) on delete cascade not null,
  client_id uuid references clients(id) on delete cascade not null,
  log_date timestamp with time zone not null,
  type log_type not null,
  content text not null,
  next_plan text
);

-- Set up RLS for counseling_logs
alter table counseling_logs enable row level security;
create policy "Users can view their own counseling logs." on counseling_logs for select using (auth.uid() = user_id);
create policy "Users can insert their own counseling logs." on counseling_logs for insert with check (auth.uid() = user_id);
create policy "Users can update their own counseling logs." on counseling_logs for update using (auth.uid() = user_id);
create policy "Users can delete their own counseling logs." on counseling_logs for delete using (auth.uid() = user_id);
