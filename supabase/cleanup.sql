-- ============================================
-- CLEANUP SCRIPT — Run this FIRST to fix corrupted state
-- Run in Supabase SQL Editor
-- ============================================

-- Delete seed data from all tables
delete from messages;
delete from conversations;
delete from notifications;
delete from event_registrations;
delete from travel_routes;
delete from projects;
delete from connections;
delete from profiles;

-- Clean up corrupted auth entries
delete from auth.identities where user_id in (
  'a1111111-1111-1111-1111-111111111111',
  'a2222222-2222-2222-2222-222222222222',
  'a3333333-3333-3333-3333-333333333333'
);
delete from auth.users where id in (
  'a1111111-1111-1111-1111-111111111111',
  'a2222222-2222-2222-2222-222222222222',
  'a3333333-3333-3333-3333-333333333333'
);
