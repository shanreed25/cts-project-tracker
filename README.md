# CTS Project Tracker

## Project description
 
CTS Project Tracker is a full-stack MERN app for managing student projects in Creative Tech Studio, my youth program where kids learn coding and AI by building digital projects.

The app has three roles. Instructors create projects for students, either from scratch or from a reusable template such as YouTube Channel Assets, and assign each project to a student. Students log in to their own dashboard, work on assigned projects, and create projects of their own. An admin manages accounts and decides who is an instructor. Admins can also do everything an instructor can. Projects are not tied to one subject: a project can be a YouTube channel brand, a website, a game, an animation, or anything else.
 
Every project holds tasks with a title, description, and status (To Do, In Progress, Done), so instructors and students can both see progress at a glance.

## Version 1

Version 1 is saved on the version-1 branch. It is a snapshot of the app with most of the required Pro-Tasker features working locally. Development continues on the version-2 branch.

### What version 1 includes

**Backend (Express, MongoDB, Mongoose)**

- User, Project, and Task models, linked with `ref` (a project belongs to a user, a task belongs to a project), with validation
- Register and log in with JWTs; passwords hashed with bcrypt in a pre-save hook
- Three roles (admin, instructor, student); every new account starts as a student, and only an admin can change a role
- Full CRUD for projects and tasks, protected by `authMiddleware`, limited to projects the logged-in user owns
- Admin routes to list users and change a user's role
- Errors returned as JSON with a `message`, including a 404 for unknown `/api` routes

**Frontend (React, Vite, React Router)**

- Pages for login, register, dashboard, project details, admin, and not found
- Protected routes: logged-out users are sent to `/login`, and `/admin` is for admins only
- Create, edit, and delete projects and tasks; change a task's status from a dropdown
- Edit forms open in modal dialogs
- Loading, error, and empty states on each page
- The user is logged out when their token expires, both when the app loads and when a request returns 401

### Not in version 1 yet

- **Context API for auth state:** the logged-in user is still passed down as props from `App`
- **Custom hooks** (such as `useAuth`)
- **Styling and responsive layout** for desktop, tablet, and phone
- **Deployment to Render:** no live URLs yet
- **Project assignment:** instructors cannot assign projects to students yet
- **Role-based dashboards:** every role sees only their own projects
- **Instructor and admin access to student projects:** every user can only manage projects they own
- **Templates** (stretch goal)
- **Backend setup instructions** in the README
 
## Version 2

Version 2 is on the version-2 branch and is merged into `main` when it is done.

### What version 2 adds

- Context API for auth state: `AuthProvider` holds the token and logged-in user, and components read them with the `useAuth()` custom hook instead of props or localStorage
- Session expiry moved into `AuthProvider` (same behavior as version 1)
 
## Planned features
 
> The required features come first, then student assignment and templates, then the extras only after deployment works.
 
**Required (all roles)**
 
- Register, log in, and log out, with the session kept in a JWT; every new account starts as a student
- Dashboard listing projects the user owns
- Create, view, edit, and delete a project (name and description)
- Project details page with the project's tasks
- Create, edit, and delete tasks with title, description, and status
- Loading and error messages on every request
- Responsive layout for desktop, tablet, and phone

**Admin features**

- Admin page listing all users, with a dropdown to change each user's role (admin, instructor, student)
- Only admins can see the admin page or call the admin routes
- An admin cannot remove their own admin role, so the app always keeps at least one admin
- The first admin is created from the command line with `npm run set-role -- <email> admin`

**Instructor and student features (collaboration goal)**
 
- Instructor assigns a project to a student by email; the student becomes a collaborator
- Student dashboard shows two lists: My Projects (owned) and Assigned to Me
- Students can view assigned projects and update task status and details, but cannot edit project details or delete the project
- Instructor dashboard shows which student each assigned project belongs to
 
**Templates (instructors and admins)**
 
- Instructor saves a project as a template with a set of starter tasks
- Templates list on the instructor dashboard (for example, YouTube Channel Assets, Website Starter, Animation Short)
- Use template copies the template and its tasks into a new project and assigns it to a student
 
**Extras if time allows**
 
- Progress bar on each project card (tasks done out of total)
- Filter a project's tasks by status
 
## Technologies and data models
 
The stack is the standard MERN setup from the course, starting from my TaskMaster code.
 
| Layer | Technology |
| --- | --- |
| Database | MongoDB Atlas with Mongoose |
| Backend | Node.js, Express, JWT (jsonwebtoken), bcrypt, dotenv, cors |
| Frontend | React with Vite, React Router (`react-router`), Context API for auth, fetch or Axios |
| Styling | CSS with variables for the CTS brand colors (orange, teal, navy) |
| Deployment | Render Web Service (backend) and Render Static Site (frontend) |
 
**Mongoose models**
 
- **User:** username (unique), email (unique), password (hashed with bcrypt in a pre-save hook), role (enum: admin, instructor, student; default student)
- **Project:** name, description, user (ref User, the project's owner)
  - Planned: collaborators (array of ref User) for project assignment, and isTemplate (boolean, default false) for templates
- **Task:** title, description, status (enum: To Do, In Progress, Done), project (ref Project)
 
 
- **Auth:** verifies the JWT and attaches the user to the request
- **Ownership:** only the project owner can edit project details or delete the project
- **Access:** the owner or a collaborator can view the project and manage its tasks
- **Role:** only admins can list users and change roles; only instructors and admins can create templates, use templates, or assign projects
 
## API endpoints
 
All project and task routes require a valid JWT plus the ownership, access, or role check noted in the Access column.
 
| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| POST | /api/users/register | Create an account (always a student) | Public |
| POST | /api/users/login | Log in and receive a JWT | Public |
| GET | /api/users | List all users | Admin |
| PATCH | /api/users/:id/role | Change a user's role | Admin |
| GET | /api/projects | List owned projects and assigned projects | Logged in |
| POST | /api/projects | Create a project | Logged in |
| GET | /api/projects/:id | Get one project | Owner or collaborator |
| PUT | /api/projects/:id | Update project details | Owner |
| DELETE | /api/projects/:id | Delete a project and its tasks | Owner |
| POST | /api/projects/:id/assign | Assign a project to a student by email | Instructor or admin, and owner |
| GET | /api/templates | List the user's templates | Instructor or admin |
| POST | /api/templates/:id/use | Copy a template and its tasks into a new project | Instructor or admin |
| GET | /api/projects/:projectId/tasks | List a project's tasks | Owner or collaborator |
| POST | /api/projects/:projectId/tasks | Add a task | Owner or collaborator |
| PUT | /api/tasks/:taskId | Update a task, including status | Owner or collaborator |
| DELETE | /api/tasks/:taskId | Delete a task | Owner or collaborator |
 

 
Templates and the extras (progress bar, filters) are stretch goals, built only if everything above is deployed and working.
 
## Out of scope
 
Image uploads, rich-text editing, and extra roles stay out of this project so the graded requirements get finished first.
 
- **Image uploads** for finished work would need outside storage such as Cloudinary
- **Rich-text task descriptions** would add an editor library without adding rubric points
- **Parent accounts** would add a fourth role; admin, instructor, and student only for now