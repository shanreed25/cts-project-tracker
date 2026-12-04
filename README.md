# CTS Project Tracker

**A full-stack MERN app for managing projects. The app has three roles. Instructors create projects for students, either from scratch or from a reusable template such as YouTube Channel Assets, and assign each project to a student. Students log in to their own dashboard, work on assigned projects, and create projects of their own. An admin manages accounts and decides who is an instructor. Admins can also do everything an instructor can. Projects are not tied to one subject: a project can be a YouTube channel brand, a website, a game, an animation, or anything else. Every project holds tasks with a title, description, and status (To Do, In Progress, Done), so instructors and students can both see progress at a glance.**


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
 