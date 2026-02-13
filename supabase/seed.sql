-- ============================================
-- NexGen Connect — Seed Data for Demo
-- Run this AFTER cleanup.sql and schema.sql in Supabase SQL Editor
-- ============================================
-- These are sample "other users" for the demo (display-only, not login-able).
-- YOU will create your own account via the Register page.

-- Step 1: Temporarily drop the FK constraint on profiles
-- so we can insert demo profiles without auth.users entries
alter table profiles drop constraint if exists profiles_id_fkey;

-- Step 2: Insert demo profiles
insert into profiles (id, full_name, email, country, university, profile_image, profession, skills, interests, bio)
values
  ('a1111111-1111-1111-1111-111111111111', 'Sarah Chen', 'sarah.chen@mit.edu',
   'United States', 'MIT',
   'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
   'AI Researcher',
   array['Python', 'TensorFlow', 'PyTorch'],
   array['AI', 'Machine Learning', 'Research'],
   'Passionate about advancing AI for social good.'),

  ('a2222222-2222-2222-2222-222222222222', 'Michael Torres', 'michael.torres@stanford.edu',
   'United States', 'Stanford University',
   'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
   'Full-Stack Developer',
   array['React', 'Figma', 'TypeScript'],
   array['Web Development', 'UI/UX', 'Startups'],
   'Building beautiful, user-friendly web applications.'),

  ('a3333333-3333-3333-3333-333333333333', 'Priya Sharma', 'priya.sharma@berkeley.edu',
   'India', 'UC Berkeley',
   'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
   'Data Scientist',
   array['R', 'SQL', 'Tableau'],
   array['Data Science', 'Analytics', 'Visualization'],
   'Turning data into actionable insights.')
on conflict (id) do update set
  full_name = excluded.full_name,
  email = excluded.email,
  country = excluded.country,
  university = excluded.university,
  profile_image = excluded.profile_image,
  profession = excluded.profession,
  skills = excluded.skills,
  interests = excluded.interests,
  bio = excluded.bio;

-- Step 3: Re-add the FK constraint with NOT VALID (skips checking existing rows)
alter table profiles
  add constraint profiles_id_fkey
  foreign key (id) references auth.users(id) on delete cascade
  not valid;

-- Projects
insert into projects (id, title, description, image, skills_required, members, max_members, status, visibility, owner_id)
values
  (gen_random_uuid(), 'AI-Powered Study Assistant',
   'Building an intelligent study companion using GPT-4 and machine learning',
   'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
   array['Python', 'Machine Learning', 'React'],
   3, 5, 'Recruiting', 'Public',
   'a1111111-1111-1111-1111-111111111111'),

  (gen_random_uuid(), 'Campus Event Platform',
   'A modern platform for discovering and managing university events',
   'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
   array['React', 'Node.js', 'MongoDB'],
   4, 6, 'Active', 'University Only',
   'a2222222-2222-2222-2222-222222222222'),

  (gen_random_uuid(), 'Climate Data Visualization',
   'Interactive dashboard for analyzing climate change data',
   'https://images.unsplash.com/photo-1569163139394-de4798aa62b6?w=800',
   array['Python', 'D3.js', 'Data Science'],
   2, 4, 'Active', 'Public',
   'a3333333-3333-3333-3333-333333333333');

-- Events
insert into events (id, title, organizer, description, image, date, location, skills_required, max_participants, registration_deadline)
values
  (gen_random_uuid(), 'Tech Startup Pitch Night',
   'Entrepreneurship Club',
   'Showcase your startup ideas to investors and fellow students',
   'https://images.unsplash.com/photo-1559223607-93f0f46e1f6b?w=800',
   '2026-03-15', 'Innovation Hub, Building A',
   array['Entrepreneurship', 'Pitching', 'Business'],
   100, '2026-03-10'),

  (gen_random_uuid(), 'AI & Machine Learning Workshop',
   'Computer Science Department',
   'Hands-on workshop covering latest AI techniques and frameworks',
   'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=800',
   '2026-02-20', 'CS Building, Room 301',
   array['Python', 'Machine Learning'],
   80, '2026-02-18'),

  (gen_random_uuid(), 'Global Hackathon 2026',
   'Tech Society',
   '48-hour hackathon with participants from around the world',
   'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800',
   '2026-04-05', 'Student Center',
   array['Programming', 'Teamwork', 'Innovation'],
   200, '2026-03-30');

-- Travel Routes
insert into travel_routes (id, start_location, destination, date, time, transport, seats_available, max_seats, creator_id)
values
  (gen_random_uuid(), 'Stanford Campus', 'San Francisco Airport',
   '2026-02-15', '14:00', 'Car', 2, 4,
   'a1111111-1111-1111-1111-111111111111'),

  (gen_random_uuid(), 'MIT', 'Boston Tech Conference',
   '2026-02-18', '08:30', 'Bus', 15, 20,
   'a2222222-2222-2222-2222-222222222222');
