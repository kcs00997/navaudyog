# Project Plan & Development Roadmap

This document outlines the phased development approach for the Job Portal platform.

## Phase 1: Foundation & Authentication (Current Phase)
**Goal:** Setup the project infrastructure, implement secure authentication, and establish role-based routing.
- Initialize Next.js project with TypeScript and Tailwind CSS.
- Configure Supabase project and database connection.
- Implement Supabase Auth (Email/Password).
- Create UI for Login and Registration flows.
- Implement context/hooks for global state management of the user session.
- Develop role-based route guards (Middleware) to protect Admin, Employer, and Employee routes.
- Build generic Landing Page.

## Phase 2: Profiles & Core Entities
**Goal:** Allow users to establish their presence on the platform.
- Setup Supabase PostgreSQL schema via migrations (Tables, RLS policies, Triggers).
- Implement Employee Profile creation and editing UI.
- Implement Resume Upload functionality (Supabase Storage).
- Implement Company Profile creation and editing UI for Employers.

## Phase 3: Job Management & Discovery
**Goal:** Enable the core marketplace dynamics (posting and finding jobs).
- Employer: Job posting form with validation (Draft, Publish flows).
- Employer: Job listings management dashboard.
- Employee: Job search page with advanced filters (Location, Remote, Role).
- Employee: Detailed job view page.

## Phase 4: Applications & Tracking
**Goal:** Facilitate the hiring process.
- Employee: One-click application flow with optional cover letter.
- Employee: Application history and status tracking dashboard.
- Employer: Candidate Kanban board (Applied → Reviewing → Interviewing → Hired).
- Employer: Application review detailed view.

## Phase 5: Administration & Polish
**Goal:** Platform moderation, analytics, and UX improvements.
- Admin: User management table (ban/elevate).
- Admin: Job posting moderation queue.
- Implement platform analytics dashboard.
- Comprehensive UI/UX polish (loading skeletons, toast notifications, responsive checks).
- Final security audit on RLS policies.
