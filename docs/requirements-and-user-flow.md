
# TaskFlow – Requirement Analysis & User Flow

## 1. Project Overview

TaskFlow is a task and team collaboration management application that helps organizations manage projects, assign tasks to team members, and monitor work progress through a centralized dashboard.

## 2. User Roles

### Administrator
- Access the dashboard.
- Create and delete projects.
- Create tasks and assign them to team members.
- View project and task information.
- Manage administrative access.

### Manager
- Access the dashboard.
- Create and manage projects.
- Create and assign tasks.
- Monitor task progress.

### Team Member
- Log in to the application.
- View assigned tasks.
- Update the status of assigned tasks.
- Track task progress.

## 3. Functional Requirements

1. Users can register and log in.
2. The application displays a role-based dashboard.
3. Administrators and managers can create projects.
4. Administrators and managers can create and assign tasks.
5. Users can view permitted project and task information.
6. Team members can update the status of their assigned tasks.
7. Users can search and filter tasks.
8. The dashboard displays project and task statistics.
9. The application provides success and error feedback.

## 4. Non-Functional Requirements

- Responsive user interface.
- Secure authentication.
- Role-based access control.
- Database-backed data persistence.
- Input validation.
- Maintainable and readable code.
- Environment-based configuration for credentials.

## 5. Application Sitemap

```text
TaskFlow
│
├── Authentication
│   ├── Login
│   └── Registration
│
└── Dashboard (Protected)
    ├── Overview
    │   ├── Project Statistics
    │   └── Task Statistics
    │
    ├── Projects
    │   ├── Project Listing
    │   ├── Create Project
    │   └── Delete Project
    │
    ├── Tasks
    │   ├── Task Listing
    │   ├── Create Task
    │   ├── Assign Task
    │   ├── Search and Filter
    │   └── Update Task Status
    │
    └── Sign Out
```

## 6. User Flow

### Authentication Flow

1. User opens TaskFlow.
2. User selects Login or Registration.
3. Supabase authenticates the user.
4. The application loads the user's profile and role.
5. The user is taken to the protected dashboard.

### Administrator / Manager Flow

1. Log in.
2. View dashboard statistics.
3. Create a project.
4. Create a task.
5. Select a project and assign a team member.
6. View task progress.
7. Monitor dashboard updates.

### Team Member Flow

1. Log in.
2. View assigned tasks.
3. Select a task.
4. Update its status.
5. View the updated task status.

## 7. Main Application Screens

| Screen | Purpose |
|---|---|
| Login | Authenticate existing users |
| Registration | Create new user accounts |
| Dashboard | Display project and task statistics |
| Projects | Display available projects |
| Create Project | Add a new project |
| Recent Tasks | Search, filter and track tasks |
| Create Task | Create and assign a task |

## 8. System Architecture

```text
        User / Browser
              |
              v
       Next.js Frontend
              |
              v
       Supabase Client
              |
       +------+------+
       |             |
       v             v
 Supabase Auth   PostgreSQL
                     |
                     v
              Row Level Security
                     |
                     v
             Application Data
```

## 9. Technology Decisions

- Next.js was selected for the application frontend.
- React and TypeScript were used for UI development and application logic.
- Tailwind CSS was used for responsive styling.
- Supabase Authentication handles user authentication.
- PostgreSQL stores application data.
- Row Level Security enforces database-level access permissions.

## 10. Scope and Limitations

The current implementation focuses on authentication, project management, task assignment, task progress tracking, and role-based access.

Advanced features such as notifications, pagination, dedicated project editing, and automated testing are outside the current implementation scope.
