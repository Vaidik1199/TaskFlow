
# TaskFlow – Task & Team Collaboration Management

TaskFlow is a full-stack web application designed to help teams organize projects, assign tasks, and track work progress through a role-based dashboard.

## Features

- User registration and login
- Role-based access for Admin, Manager, and Team Member
- Dashboard with project and task statistics
- Create and delete projects
- Create and assign tasks to team members
- Update task status (Pending, In Progress, Completed)
- Search and filter tasks
- Set task due dates
- Responsive dashboard interface
- Protected data access using Supabase Row Level Security (RLS)

## Technology Stack

**Frontend**
- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide React

**Backend and Database**
- Supabase Authentication
- Supabase PostgreSQL
- Supabase Row Level Security

## User Roles

| Role | Permissions |
|---|---|
| Administrator | Manage projects, create and assign tasks, manage users |
| Manager | Manage projects and tasks, assign tasks |
| Team Member | View assigned tasks and update task status |

## Database Structure

The application uses three main tables:

### profiles
- id – Primary key linked to Supabase Auth users
- full_name – User's name
- role – User role
- created_at – Account creation timestamp

### projects
- id – Primary key
- name – Project name
- description – Project description
- status – Project status
- created_by – User who created the project
- created_at – Creation timestamp

### tasks
- id – Primary key
- title – Task title
- description – Task description
- project_id – Foreign key referencing projects
- assigned_to – Foreign key referencing profiles
- created_by – User who created the task
- status – Task progress status
- due_date – Task deadline
- created_at – Creation timestamp

## Project Setup

### Prerequisites
- Node.js
- npm
- Supabase account

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd taskflow
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Add your own Supabase project credentials. Never commit environment files or secret keys.

### Run Locally

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Testing Performed

- User registration and login
- Project creation and deletion
- Task creation and assignment
- Task status updates by team members
- Role-based interface permissions
- Dashboard statistics
- Task search and filtering

## Security

- Supabase Authentication for user authentication
- PostgreSQL Row Level Security policies
- Role-based authorization
- Foreign key constraints
- Environment variables for project credentials

## Known Limitations

- No dedicated project editing screen
- No pagination for large task lists
- No email notification system
- No dedicated team management interface
- No automated test suite yet

## AI Assistance Disclosure

AI assistance was used during development for guidance, debugging, and code suggestions. The implementation was reviewed and tested during development.

## Future Improvements

- Task editing and advanced management
- Team management interface
- Notifications and reminders
- Automated unit and integration tests
- Deployment and production monitoring

## Author

Developed as part of the DevTech Full Stack Development Intern Ability Assessment.
