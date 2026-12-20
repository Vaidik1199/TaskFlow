# TaskFlow – Task & Team Collaboration Management

A full-stack project and task management application built to help teams organize projects, assign responsibilities, and track work progress through a role-based workspace.

## 🚀 Live Demo

**Live Application:** [https://taskflowvhc.vercel.app/](https://taskflowvhc.vercel.app/)

**GitHub Repository:** [https://github.com/Vaidik1199/TaskFlow](https://github.com/Vaidik1199/TaskFlow)

---

## 📌 Overview

TaskFlow provides a centralized workspace where administrators, managers, and team members can collaborate on projects and tasks.

Users can create projects, assign tasks, monitor progress, and view dashboard statistics according to their access permissions.

The application is built using Next.js, TypeScript, and Supabase, with PostgreSQL as its database.

## ✨ Features

- User registration and login
- Role-based access for Admin, Manager, and Team Member
- Dashboard with project and task statistics
- Project creation, editing, and deletion
- Task creation, editing, deletion, and assignment
- Task status management
- Task due dates
- Search and status-based filtering
- Team member overview
- Responsive interface for different screen sizes
- Protected database access using Supabase Row Level Security (RLS)

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL |
| Authorization | Supabase Row Level Security |
| Deployment | Vercel |
| Version Control | Git and GitHub |

## 👥 User Roles and Permissions

| Role | Permissions |
|---|---|
| Administrator | Manage projects, create and assign tasks, and access permitted team information |
| Manager | Create and manage projects and tasks, assign tasks to team members |
| Team Member | View assigned tasks and update their task status |

Access to application data is additionally controlled through database-level Row Level Security policies.

## 🗄️ Database Structure

TaskFlow uses three main relational tables.

### 1. Profiles

Stores additional information associated with authenticated users.

- `id` – Primary key linked to Supabase Auth
- `full_name` – User's full name
- `role` – User role
- `created_at` – Account creation timestamp

### 2. Projects

Stores project information.

- `id` – Primary key
- `name` – Project name
- `description` – Project description
- `status` – Project status
- `created_by` – User who created the project
- `created_at` – Creation timestamp

### 3. Tasks

Stores tasks associated with projects and team members.

- `id` – Primary key
- `title` – Task title
- `description` – Task description
- `project_id` – Foreign key referencing projects
- `assigned_to` – Foreign key referencing profiles
- `created_by` – User who created the task
- `status` – Task progress status
- `due_date` – Task deadline
- `created_at` – Creation timestamp

**Relationships:**
- One project can contain multiple tasks.
- A team member can be assigned multiple tasks.
- Each task belongs to a project and can be assigned to a team member.

## ⚙️ Getting Started

Follow these steps to run TaskFlow locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- A Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/Vaidik1199/TaskFlow.git
cd TaskFlow
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add your Supabase project credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Replace the placeholder values with your own Supabase project URL and publishable key.

**Important:** Never commit `.env.local` or expose private service-role keys.

### 4. Configure the Database

- Create a Supabase project.
- Open the Supabase SQL Editor.
- Execute the SQL setup script provided in `database/schema.sql`.
- Configure the required environment variables.

### 5. Start the Development Server

```bash
npm run dev
```

Open the following URL in your browser:

[http://localhost:3000](http://localhost:3000)

## 🧪 Testing

The following application workflows have been manually tested:

- User registration and login
- Project creation and deletion
- Task creation and assignment
- Task status updates by team members
- Role-based access and permissions
- Dashboard statistics
- Task search and filtering

Detailed test cases are available in `docs/test-cases.md`.

**Note:** These are manual functional checks. An automated unit and integration test suite has not yet been implemented.

## 🔐 Security

The application uses the following security measures:

- Supabase Authentication for user authentication.
- PostgreSQL Row Level Security policies for database access control.
- Role-based authorization.
- Foreign key constraints and database relationships.
- Environment variables for application credentials.
- Protected access to user and project data.

## ⚠️ Known Limitations

- No pagination for large task lists.
- No email notification system.
- No dedicated interface for managing user roles.
- No automated unit or integration test suite.

## 🔮 Future Improvements

- Advanced task filtering, sorting, and pagination.
- Email notifications and task reminders.
- Dedicated team and user management.
- Automated testing.
- Improved monitoring and production analytics.

## 🤖 AI Assistance Disclosure

AI assistance was used during development for technical guidance, debugging, and code suggestions. The implementation was reviewed and manually tested during development.

## 👨‍💻 Author

**Vaidik Choudhary**

Developed as part of the **DevTech Full Stack Development Intern Ability Assessment**.

---

*TaskFlow – Organize projects. Assign tasks. Track progress.*
