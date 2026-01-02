-- Decision Roulette Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- TABLES (in correct order for foreign keys)
-- ============================================

-- Rooms table (without winner_id FK for now)
create table if not exists public.rooms (
  id uuid primary key default uuid_generate_v4(),
  code varchar(6) unique not null,
  organizer_id uuid not null,
  status varchar(20) default 'waiting' check (status in ('waiting', 'voting', 'spinning', 'finished')),
  winner_id uuid, -- FK added later
  created_at timestamp with time zone default now()
);

-- Participants table
create table if not exists public.participants (
  id uuid primary key default uuid_generate_v4(),
  room_id uuid references public.rooms(id) on delete cascade not null,
  user_id uuid not null,
  user_name varchar(50) not null,
  is_organizer boolean default false,
  has_voted boolean default false,
  joined_at timestamp with time zone default now(),
  unique(room_id, user_id)
);

-- Choices table
create table if not exists public.choices (
  id uuid primary key default uuid_generate_v4(),
  room_id uuid references public.rooms(id) on delete cascade not null,
  label varchar(100) not null,
  created_at timestamp with time zone default now()
);

-- Now add the foreign key for winner_id
alter table public.rooms
  add constraint rooms_winner_id_fkey
  foreign key (winner_id) references public.choices(id) on delete set null;

-- Votes table
create table if not exists public.votes (
  id uuid primary key default uuid_generate_v4(),
  choice_id uuid references public.choices(id) on delete cascade not null,
  participant_id uuid references public.participants(id) on delete cascade not null,
  vote_type varchar(20) not null check (vote_type in ('plus_plus', 'plus', 'minus')),
  created_at timestamp with time zone default now(),
  unique(participant_id, vote_type)
);

-- ============================================
-- INDEXES
-- ============================================

create index if not exists idx_rooms_code on public.rooms(code);
create index if not exists idx_rooms_status on public.rooms(status);
create index if not exists idx_participants_room on public.participants(room_id);
create index if not exists idx_participants_user on public.participants(user_id);
create index if not exists idx_choices_room on public.choices(room_id);
create index if not exists idx_votes_choice on public.votes(choice_id);
create index if not exists idx_votes_participant on public.votes(participant_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Enable RLS
alter table public.rooms enable row level security;
alter table public.participants enable row level security;
alter table public.choices enable row level security;
alter table public.votes enable row level security;

-- Rooms policies
create policy "Anyone can view rooms"
  on public.rooms for select
  using (true);

create policy "Authenticated users can create rooms"
  on public.rooms for insert
  with check (auth.uid() is not null);

create policy "Organizer can update room"
  on public.rooms for update
  using (organizer_id = auth.uid());

-- Participants policies
create policy "Anyone can view participants"
  on public.participants for select
  using (true);

create policy "Authenticated users can join rooms"
  on public.participants for insert
  with check (auth.uid() = user_id);

create policy "Participants can update themselves"
  on public.participants for update
  using (user_id = auth.uid());

-- Choices policies
create policy "Anyone can view choices"
  on public.choices for select
  using (true);

create policy "Organizer can create choices"
  on public.choices for insert
  with check (
    exists (
      select 1 from public.rooms
      where rooms.id = room_id
      and rooms.organizer_id = auth.uid()
    )
  );

create policy "Organizer can delete choices"
  on public.choices for delete
  using (
    exists (
      select 1 from public.rooms
      where rooms.id = room_id
      and rooms.organizer_id = auth.uid()
    )
  );

-- Votes policies
create policy "Votes visible after voting ends"
  on public.votes for select
  using (
    exists (
      select 1 from public.choices
      join public.rooms on rooms.id = choices.room_id
      where choices.id = choice_id
      and rooms.status in ('spinning', 'finished')
    )
    or
    exists (
      select 1 from public.participants
      where participants.id = participant_id
      and participants.user_id = auth.uid()
    )
  );

create policy "Participants can vote during voting phase"
  on public.votes for insert
  with check (
    exists (
      select 1 from public.participants
      join public.choices on choices.room_id = participants.room_id
      join public.rooms on rooms.id = choices.room_id
      where participants.id = participant_id
      and participants.user_id = auth.uid()
      and choices.id = choice_id
      and rooms.status = 'voting'
    )
  );

create policy "Participants can delete their votes"
  on public.votes for delete
  using (
    exists (
      select 1 from public.participants
      where participants.id = participant_id
      and participants.user_id = auth.uid()
    )
  );

-- ============================================
-- REALTIME
-- ============================================

-- Enable realtime for all tables
alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.participants;
alter publication supabase_realtime add table public.choices;
alter publication supabase_realtime add table public.votes;
