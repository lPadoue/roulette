# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Decision Roulette is a real-time multiplayer web app where groups can make decisions via weighted voting and a spinning wheel. Built with React, TypeScript, Vite, Tailwind CSS, and Supabase for real-time backend.

## Commands

```bash
npm run dev      # Start development server
npm run build    # TypeScript check + Vite build
npm run lint     # ESLint
npm run preview  # Preview production build
```

## Environment Setup

Copy `.env.example` to `.env` and configure Supabase credentials:
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key

## Architecture

### State Management
- **Zustand stores** in `src/stores/`:
  - `authStore.ts` - Anonymous auth state, persists username to localStorage
  - `roomStore.ts` - Room, participants, choices, and votes state

### Real-time Sync
- `src/hooks/useRealtime.ts` - Supabase Postgres Changes subscriptions for live updates on rooms, participants, choices, and votes tables

### Core Data Flow
1. Users authenticate anonymously via Supabase Auth (`authStore.signInAnonymously`)
2. Organizer creates room → generates 6-char code → becomes participant
3. Others join via room code
4. Room progresses through states: `waiting` → `voting` → `spinning` → `finished`
5. Votes modify choice weights; wheel spin uses weighted random selection

### Voting System
Defined in `src/lib/constants.ts`:
- `++` vote: +3 weight
- `+` vote: +1 weight
- `−` vote: -2 weight
- Base weight per choice: 10, minimum: 1

Weight calculation in `src/utils/probability.ts` (`calculateWeights`) aggregates votes into percentages for wheel segments.

### Key Hooks
- `useRoom` - Create/join/load rooms, update status
- `useWheel` - Spin logic, rotation calculation, winner selection
- `useChoices` - Add/remove choices
- `useVoting` - Submit votes, mark participant as voted
- `useRealtime` - Subscribe to database changes

### Component Organization
- `src/components/ui/` - Reusable primitives (Button, Card, Badge)
- `src/components/layout/` - PageContainer, Header
- `src/components/room/` - RoomCode display, ParticipantList
- `src/components/choices/` - ChoiceInput, ChoiceList, ChoiceCard
- `src/components/voting/` - VotingPanel, VoteButton, VoteResults
- `src/components/wheel/` - SVG wheel with framer-motion animations

### Path Aliases
`@/*` maps to `./src/*` (configured in tsconfig.json and vite.config.ts)

## Database Schema (Supabase)

Four tables: `rooms`, `participants`, `choices`, `votes` - types defined in `src/lib/types.ts`

## Language

UI text is in French.
