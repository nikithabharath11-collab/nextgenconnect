-- ============================================
-- NexGen Connect — Supabase Database Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- ============================================

-- 1. PROFILES (extends auth.users)
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  email text not null,
  country text default '',
  university text default '',
  profile_image text default '',
  profession text default 'Student',
  skills text[] default '{}',
  interests text[] default '{}',
  bio text default '',
  created_at timestamptz default now()
);

-- 2. CONNECTIONS
create table if not exists connections (
  id uuid default gen_random_uuid() primary key,
  requester_id uuid references profiles(id) on delete cascade not null,
  receiver_id uuid references profiles(id) on delete cascade not null,
  status text check (status in ('pending', 'accepted', 'rejected')) default 'pending',
  compatibility int default 85,
  created_at timestamptz default now()
);

-- 3. PROJECTS
create table if not exists projects (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text default '',
  image text default '',
  skills_required text[] default '{}',
  members int default 1,
  max_members int default 5,
  status text check (status in ('Active', 'Completed', 'Recruiting')) default 'Recruiting',
  visibility text check (visibility in ('Public', 'University Only', 'Private')) default 'Public',
  owner_id uuid references profiles(id) on delete set null,
  created_at timestamptz default now()
);

-- 4. EVENTS
create table if not exists events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  organizer text default '',
  description text default '',
  image text default '',
  date date not null,
  location text default '',
  skills_required text[] default '{}',
  max_participants int default 100,
  registration_deadline date,
  created_at timestamptz default now()
);

-- 5. EVENT REGISTRATIONS
create table if not exists event_registrations (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references events(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(event_id, user_id)
);

-- 6. TRAVEL ROUTES
create table if not exists travel_routes (
  id uuid default gen_random_uuid() primary key,
  start_location text not null,
  destination text not null,
  date date not null,
  time text default '',
  transport text check (transport in ('Car', 'Train', 'Bus', 'Carpool')) default 'Car',
  seats_available int default 1,
  max_seats int default 4,
  creator_id uuid references profiles(id) on delete cascade not null,
  created_at timestamptz default now()
);

-- 7. CONVERSATIONS
create table if not exists conversations (
  id uuid default gen_random_uuid() primary key,
  participant1_id uuid references profiles(id) on delete cascade not null,
  participant2_id uuid references profiles(id) on delete cascade not null,
  created_at timestamptz default now()
);

-- 8. MESSAGES
create table if not exists messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references conversations(id) on delete cascade not null,
  sender_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- 9. NOTIFICATIONS
create table if not exists notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  type text check (type in ('connection', 'message', 'event', 'project')) default 'message',
  title text not null,
  description text default '',
  is_read boolean default false,
  created_at timestamptz default now()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table connections enable row level security;
alter table projects enable row level security;
alter table events enable row level security;
alter table event_registrations enable row level security;
alter table travel_routes enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table notifications enable row level security;

-- PROFILES
drop policy if exists "Profiles are viewable by authenticated users" on profiles;
create policy "Profiles are viewable by authenticated users" on profiles
  for select to authenticated using (true);

drop policy if exists "Users can update own profile" on profiles;
create policy "Users can update own profile" on profiles
  for update to authenticated using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on profiles;
create policy "Users can insert own profile" on profiles
  for insert to authenticated with check (auth.uid() = id);

-- CONNECTIONS
drop policy if exists "Connections viewable by authenticated" on connections;
create policy "Connections viewable by authenticated" on connections
  for select to authenticated using (true);

drop policy if exists "Users can create connections" on connections;
create policy "Users can create connections" on connections
  for insert to authenticated with check (auth.uid() = requester_id);

drop policy if exists "Users can update their connections" on connections;
create policy "Users can update their connections" on connections
  for update to authenticated using (auth.uid() = requester_id or auth.uid() = receiver_id);

-- PROJECTS
drop policy if exists "Projects viewable by authenticated" on projects;
create policy "Projects viewable by authenticated" on projects
  for select to authenticated using (true);

drop policy if exists "Users can create projects" on projects;
create policy "Users can create projects" on projects
  for insert to authenticated with check (auth.uid() = owner_id);

drop policy if exists "Owners can update projects" on projects;
create policy "Owners can update projects" on projects
  for update to authenticated using (auth.uid() = owner_id);

-- EVENTS
drop policy if exists "Events viewable by authenticated" on events;
create policy "Events viewable by authenticated" on events
  for select to authenticated using (true);

drop policy if exists "Users can create events" on events;
create policy "Users can create events" on events
  for insert to authenticated with check (true);

-- EVENT REGISTRATIONS
drop policy if exists "Registrations viewable by authenticated" on event_registrations;
create policy "Registrations viewable by authenticated" on event_registrations
  for select to authenticated using (true);

drop policy if exists "Users can register for events" on event_registrations;
create policy "Users can register for events" on event_registrations
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users can unregister" on event_registrations;
create policy "Users can unregister" on event_registrations
  for delete to authenticated using (auth.uid() = user_id);

-- TRAVEL ROUTES
drop policy if exists "Routes viewable by authenticated" on travel_routes;
create policy "Routes viewable by authenticated" on travel_routes
  for select to authenticated using (true);

drop policy if exists "Users can create routes" on travel_routes;
create policy "Users can create routes" on travel_routes
  for insert to authenticated with check (auth.uid() = creator_id);

-- CONVERSATIONS
drop policy if exists "Users can view own conversations" on conversations;
create policy "Users can view own conversations" on conversations
  for select to authenticated using (auth.uid() = participant1_id or auth.uid() = participant2_id);

drop policy if exists "Users can create conversations" on conversations;
create policy "Users can create conversations" on conversations
  for insert to authenticated with check (auth.uid() = participant1_id or auth.uid() = participant2_id);

-- MESSAGES
drop policy if exists "Users can view messages in their conversations" on messages;
create policy "Users can view messages in their conversations" on messages
  for select to authenticated using (
    conversation_id in (
      select id from conversations where participant1_id = auth.uid() or participant2_id = auth.uid()
    )
  );

drop policy if exists "Users can send messages" on messages;
create policy "Users can send messages" on messages
  for insert to authenticated with check (auth.uid() = sender_id);

drop policy if exists "Users can mark messages as read" on messages;
create policy "Users can mark messages as read" on messages
  for update to authenticated using (
    conversation_id in (
      select id from conversations where participant1_id = auth.uid() or participant2_id = auth.uid()
    )
  );

-- NOTIFICATIONS
drop policy if exists "Users can view own notifications" on notifications;
create policy "Users can view own notifications" on notifications
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can update own notifications" on notifications;
create policy "Users can update own notifications" on notifications
  for update to authenticated using (auth.uid() = user_id);

drop policy if exists "System can create notifications" on notifications;
create policy "System can create notifications" on notifications
  for insert to authenticated with check (true);

-- ============================================
-- AUTO-CREATE PROFILE ON SIGNUP (Trigger)
-- ============================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if exists, then create
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
