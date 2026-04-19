# Database Schema & Data Modeling

This document outlines the PostgreSQL database schema, utilizing Supabase for hosting and Row Level Security (RLS).

## 1. Tables

### `Users` (Managed by Supabase Auth - `auth.users`)
Extended via a public `profiles` table or custom claims. For this design, we will use a dedicated `users` table in the public schema linked to `auth.users` via a trigger.
- `id` (UUID, Primary Key, References `auth.users.id`)
- `email` (String, Unique)
- `role` (Enum: 'employee', 'employer', 'admin')
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### `EmployeeProfiles`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Unique, References `Users.id`)
- `first_name` (String)
- `last_name` (String)
- `headline` (String)
- `bio` (Text)
- `resume_url` (String, nullable)
- `skills` (Array of Strings)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### `CompanyProfiles`
- `id` (UUID, Primary Key)
- `user_id` (UUID, References `Users.id` - User who manages the company)
- `company_name` (String)
- `website` (String)
- `description` (Text)
- `logo_url` (String, nullable)
- `industry` (String)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### `JobPostings`
- `id` (UUID, Primary Key)
- `company_id` (UUID, References `CompanyProfiles.id`)
- `title` (String)
- `description` (Text)
- `requirements` (Text)
- `location` (String)
- `is_remote` (Boolean)
- `salary_range` (String, nullable)
- `status` (Enum: 'draft', 'pending_approval', 'active', 'closed')
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### `Applications`
- `id` (UUID, Primary Key)
- `job_id` (UUID, References `JobPostings.id`)
- `employee_id` (UUID, References `EmployeeProfiles.id`)
- `status` (Enum: 'applied', 'reviewing', 'interviewing', 'offered', 'hired', 'rejected')
- `cover_letter` (Text, nullable)
- `resume_url_snapshot` (String) - Points to the resume used at the time of application
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

## 2. Relationships & Constraints
- `Users` 1:1 `EmployeeProfiles`
- `Users` 1:M `CompanyProfiles` (An employer user can manage multiple companies).
- `CompanyProfiles` 1:M `JobPostings`
- `JobPostings` 1:M `Applications`
- `EmployeeProfiles` 1:M `Applications`
- **Unique Constraint:** `(job_id, employee_id)` in `Applications` to prevent duplicate applications.

## 3. Indexing Strategy
- **Primary Keys:** Automatically indexed.
- **Foreign Keys:** Index all foreign key columns (`user_id`, `company_id`, `job_id`, `employee_id`) to optimize join performance.
- **Searchable Fields:** Create trigram indices on `JobPostings.title` and `JobPostings.description` for text search. B-Tree index on `JobPostings.status` and `JobPostings.created_at`.

## 4. Row Level Security (RLS) Strategy
- **Users:** Read-only by themselves. Updates allowed only by the owner or admin.
- **EmployeeProfiles:** Public read. Update/Insert by owner.
- **CompanyProfiles:** Public read. Update/Insert by owning employer or admin.
- **JobPostings:** Public read if `status = 'active'`. Insert by employers. Update by owning employer or admin.
- **Applications:** Read by applicant (Employee) and job owner (Employer). Insert by Employee. Update status by Employer.
