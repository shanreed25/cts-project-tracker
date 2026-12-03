# CTS Class Tracker: MERN Capstone Proposal

 
## Project description
 
CTS Class Tracker is a full-stack MERN app for managing student projects in Creative Tech Studio, my youth program where kids learn coding and AI by building digital projects.
 
The app has two roles. Instructors create projects for students, either from scratch or from a reusable template such as YouTube Channel Assets, and assign each project to a student. Students log in to their own dashboard, work on assigned projects, and create projects of their own. Projects are not tied to one subject: a project can be a YouTube channel brand, a website, a game, an animation, or anything else.
 
Every project holds tasks with a title, description, and status (To Do, In Progress, Done), so instructors and students can both see progress at a glance. The app meets every Pro-Tasker feature and requirement, so the standard rubric can grade the app without changes.
 
## Mapping to Pro-Tasker requirements
 
Every required Pro-Tasker feature has a direct match, and the instructor-to-student assignment completes the collaboration stretch goal.
 
| Pro-Tasker requirement | CTS Class Tracker version |
| --- | --- |
| User management (register, log in, log out) | Instructors and students register and log in with JWT auth; each user has a role |
| Project CRUD, owner only | Whoever creates a project owns the project; only the owner can edit details or delete |
| Task CRUD with title, description, status | Tasks inside any project, with To Do, In Progress, Done |
| Collaboration (stretch) | An instructor assigns a project to a student, who becomes a collaborator and can view the project and update its tasks |
 
## Planned features
 
The required features come first, then student assignment and templates, then the extras only after deployment works.
 
**Required (both roles)**
 
- Register, log in, and log out, with the session kept in a JWT and a role of instructor or student
- Dashboard listing projects the user owns
- Create, view, edit, and delete a project (title, category, description); category is open text, not limited to YouTube
- Project details page with the project's tasks
- Create, edit, and delete tasks with title, description, and status
- Loading and error messages on every request
- Responsive layout for desktop, tablet, and phone
 
**Instructor and student features (collaboration goal)**
 
- Instructor assigns a project to a student by email; the student becomes a collaborator
- Student dashboard shows two lists: My Projects (owned) and Assigned to Me
- Students can view assigned projects and update task status and details, but cannot edit project details or delete the project
- Instructor dashboard shows which student each assigned project belongs to
 
**Templates (instructor only)**
 
- Instructor saves a project as a template with a set of starter tasks
- Templates list on the instructor dashboard (for example, YouTube Channel Assets, Website Starter, Animation Short)
- Use template copies the template and its tasks into a new project and assigns it to a student
 
**Extras if time allows**
 
- Progress bar on each project card (tasks done out of total)
- Filter projects by category or status
 
## Technologies and data models
 
The stack is the standard MERN setup from the course, starting from my TaskMaster code.
 
| Layer | Technology |
| --- | --- |
| Database | MongoDB Atlas with Mongoose |
| Backend | Node.js, Express, JWT (jsonwebtoken), bcrypt, dotenv, cors |
| Frontend | React with Vite, react-router-dom, Context API for auth, fetch or Axios |
| Styling | CSS with variables for the CTS brand colors (orange, teal, navy) |
| Deployment | Render Web Service (backend) and Render Static Site (frontend) |
 
**Mongoose models**
 
- **User:** name, email (unique), password (hashed with bcrypt in a pre-save hook), role (enum: instructor, student)
- **Project:** title, category (open text), description, owner (ref User), collaborators (array of ref User), isTemplate (boolean, default false)
- **Task:** title, description, status (enum: To Do, In Progress, Done), project (ref Project)
 
Backend folders follow the required split: models, routes, controllers, and middleware. Four middleware checks protect the routes:
 
- **Auth:** verifies the JWT and attaches the user to the request
- **Ownership:** only the project owner can edit project details or delete the project
- **Access:** the owner or a collaborator can view the project and manage its tasks
- **Role:** only instructors can create templates, use templates, or assign projects
 
## API endpoints
 
All project and task routes require a valid JWT plus the ownership, access, or role check noted in the Access column.
 
| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| POST | /api/users/register | Create an account with a role | Public |
| POST | /api/users/login | Log in and receive a JWT | Public |
| GET | /api/projects | List owned projects and assigned projects | Logged in |
| POST | /api/projects | Create a project | Logged in |
| GET | /api/projects/:id | Get one project | Owner or collaborator |
| PUT | /api/projects/:id | Update project details | Owner |
| DELETE | /api/projects/:id | Delete a project and its tasks | Owner |
| POST | /api/projects/:id/assign | Assign a project to a student by email | Instructor owner |
| GET | /api/templates | List the instructor's templates | Instructor |
| POST | /api/templates/:id/use | Copy a template and its tasks into a new project | Instructor |
| GET | /api/projects/:projectId/tasks | List a project's tasks | Owner or collaborator |
| POST | /api/projects/:projectId/tasks | Add a task | Owner or collaborator |
| PUT | /api/tasks/:taskId | Update a task, including status | Owner or collaborator |
| DELETE | /api/tasks/:taskId | Delete a task | Owner or collaborator |
 

 
Templates and the extras (progress bar, filters) are stretch goals, built only if everything above is deployed and working.
 
## Out of scope
 
Image uploads, rich-text editing, and extra roles stay out of this project so the graded requirements get finished first.
 
- **Image uploads** for finished work would need outside storage such as Cloudinary
- **Rich-text task descriptions** would add an editor library without adding rubric points
- **Parent accounts** would add a third role; instructors and students only for now
 