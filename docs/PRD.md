# Product Requirements Document (PRD): Job Portal Application

## 1. Introduction
The Job Portal is a full-stack platform designed to connect job seekers (Employees) with hiring companies (Employers). It features a secure, scalable architecture with role-based access control, allowing targeted dashboards and functionalities for Employees, Employers, and Admins.

## 2. Target Audience & Roles
- **Employee (Job Seeker):** Individuals looking for employment opportunities.
- **Employer (Company):** Companies looking to hire talent.
- **Admin:** Platform administrators responsible for moderation and system health.

## 3. Core Features & User Flows

### 3.1 Employee (Job Seeker)
- **Authentication:** Sign up / Login using email and password.
- **Profile Management:** Create and edit personal profile (skills, experience, education).
- **Resume Management:** Upload and manage resume/CV.
- **Job Search:** Browse jobs with advanced filters (location, role, salary, remote).
- **Job Applications:** Apply for jobs, track application status, and view application history.
- **Saved Jobs:** Bookmark jobs for later viewing.

### 3.2 Employer (Company)
- **Authentication:** Sign up / Login (approval may be required).
- **Company Profile:** Create and manage company details, branding, and culture.
- **Job Management:** Post new jobs, edit/deactivate existing postings.
- **Candidate Tracking:** View applicants via a Kanban board (Applied → Interview → Hired).
- **Application Review:** Review candidate profiles, resumes, and change application statuses.

### 3.3 Admin
- **User Management:** View, ban, or elevate users.
- **Content Moderation:** Approve or reject job postings to maintain platform quality.
- **Analytics Dashboard:** Monitor platform metrics (active users, total postings, application success rates).

## 4. Technical Constraints & Non-Functional Requirements
- **Tech Stack:** Next.js (TypeScript), Tailwind CSS, Supabase (PostgreSQL, Auth, Storage).
- **Security:** Strict Role-Based Access Control (RBAC) enforced at the database level using Supabase Row Level Security (RLS).
- **Performance:** Server-Side Rendering (SSR) or Static Site Generation (SSG) where appropriate for SEO and fast load times.
- **UX/UI:** Mobile-first, responsive design with accessible forms, loading states, and optimistic UI updates.
- **Data Integrity:** Fully normalized relational database schema with strict foreign key constraints.
