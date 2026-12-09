# CTS Project Tracker: Backend
**A backend REST API that handles user accounts, project management, and individual tasks.**

## Overview

- A REST API built with Node.js, Express 5, and MongoDB (through Mongoose).
- Users register and log in and get a JSON Web Token (JWT). Passwords are hashed with bcrypt.
- Users own projects, and projects hold tasks. Only the owner can see or change their own projects and tasks.
- There are three roles: `admin`, `instructor`, and `student`. New accounts are always students, and an admin changes roles.
- Deployed as a Render Web Service connected to MongoDB Atlas.

## Requirements

- Node.js 20.19 or newer
- A MongoDB Atlas cluster (or any MongoDB database) and its connection string

## Setup

1. Clone the repository and open the backend folder:

   ```bash
   git clone https://github.com/shanreed25/cts-project-tracker.git
   cd cts-project-tracker/cts-project-tracker-backend
   ```

2. Install the dependencies: `npm install`

3. Create your `.env` file from the example and fill in the values 

4. Make sure your MongoDB Atlas network access allows your IP address.

5. Start the server: `node server.js`
    - API runs at `http://localhost:3000` or the `PORT` you set

### Create the first admin

> New accounts always register as students. To make the first admin, register an account through the app or the API, then run:

```bash
npm run set-role -- you@example.com admin
```

> Log in again afterward, because a role change only applies to new tokens.

### Run the frontend

The frontend lives in `../cts-project-tracker-frontend`. Its README has its own setup steps. Start the backend first, and make sure `CLIENT_URL` in the backend `.env` matches the frontend URL (`http://localhost:5173` in development).

## Roles

> Every user has a `role` of `admin`, `instructor`, or `student`. To add a `role` of `admin` or `instructor` the user must already be registered.

- New accounts from `/api/users/register` are always `student`. A `role` sent in the register body is ignored.
- Only an admin can change a user's role, using `PATCH /api/users/:id/role`.
- The role is stored in the login token. After a role change, the user has to log in again for the new role to apply.

| Status | Meaning                                              |
| :----- | :--------------------------------------------------- |
| 401    | No token, or the token is invalid or expired         |
| 403    | Logged in, but the account's role is not allowed     |


### Script To Set a user's role

> Sets the role of an existing user from the command line. Use this to create the first admin, since the role route itself requires an admin.
- `npm run set-role -- <email> <admin|instructor|student>`

## Live API

- [API](https://cts-project-tracker-backend.onrender.com)
    - Render's free tier, sleeps after about 15 minutes without requests, so the first request takes a while

## Folder structure

```
cts-project-tracker-backend/
  server.js                  starts the app
  config/connection.js       connects to MongoDB
  models/
    User.js                  users and the ROLES list
    Project.js
    Task.js
    Roster.js                (extra feature)
  routes/
    index.js                 mounts /api and the 404 catch-all
    api/
      index.js               mounts each route file
      userRoutes.js
      projectRoutes.js
      taskRoutes.js
      rosterRoutes.js        (extra feature)
  utils/
    auth.js                  signToken, authMiddleware, requireRole
    errorHandler.js          turns errors into JSON responses
  scripts/setRole.js         command line tool to set a user's role
  .env / .env.example        secrets (the real .env is not tracked by git)
```


## API endpoints

Every endpoint grouped by resource(Current as of 12/9/2026).

Every route except register and login needs an `Authorization: Bearer <token>` header. A missing or expired token returns 401.

### Users

| Method | Endpoint | Access | Description |
| :-- | :-- | :-- | :-- |
| POST | `/api/users/register` | Public | Creates a student account and returns `{ token, user }` (201). Any `role` in the body is ignored. |
| POST | `/api/users/login` | Public | Checks email and password and returns `{ message, token, user }` (200). A wrong email or password gets the same 401 message. |
| GET | `/api/users` | Admin | Lists all users, A to Z by username. |
| PATCH | `/api/users/:id/role` | Admin | Changes one user's role. Rejects unknown roles (400), blocks an admin from removing their own admin role (400), and returns 404 for an unknown user. |

#### User Request Bodies
- `POST /api/users/register` needs `username`, `email` and `password` (8 to 72 characters)
- `POST /api/users/login` needs `email` and `password`


### Projects

Users can only see and change their own projects. The owner comes from the token, never from the request body.

| Method | Endpoint | Access | Description |
| :-- | :-- | :-- | :-- |
| POST | `/api/projects` | Logged in | Creates a project owned by the logged-in user (201). |
| GET | `/api/projects` | Logged in | Lists only the logged-in user's projects. |
| GET | `/api/projects/:id` | Owner | Gets one project. Returns 404 if the project does not exist and 403 if it belongs to someone else. |
| PUT | `/api/projects/:id` | Owner | Updates `name` and `description` only. |
| DELETE | `/api/projects/:id` | Owner | Deletes the project and all its tasks. |

#### Project Request Bodies
- `POST /api/projects` needs `name` and `description`.
- `POST /api/projects/:projectId/tasks` needs `title` and `description`, and `status` is optional (To Do, In Progress or Done, default To Do).


### Tasks

Task routes check ownership through the task's parent project.

| Method | Endpoint | Access | Description |
| :-- | :-- | :-- | :-- |
| POST | `/api/projects/:projectId/tasks` | Owner of project | Creates a task in the project (201). |
| GET | `/api/projects/:projectId/tasks` | Owner of project | Lists the project's tasks. |
| PUT | `/api/tasks/:taskId` | Owner of parent project | Updates only the fields that were sent (`title`, `description`, `status`). |
| DELETE | `/api/tasks/:taskId` | Owner of parent project | Deletes a task. |

### Rosters (extra feature)

Rosters are beyond the standard Pro-Tasker requirements.

| Method | Endpoint | Access | Description |
| :-- | :-- | :-- | :-- |
| POST | `/api/rosters` | Admin | Creates an empty roster from `name` (201). |
| GET | `/api/rosters` | Admin | Lists every roster A to Z, with the instructor and students filled in. |
| PUT | `/api/rosters/:id/students` | Admin | Replaces the student list with `{ studentIds: [...] }`. An empty list clears it. |
| PUT | `/api/rosters/:id/instructor` | Admin | Sets the instructor with `{ instructorId: "..." }` or clears it with `{ instructorId: null }`. |
| GET | `/api/rosters/mine` | Instructor | Lists the rosters where the logged-in user is the instructor, with students filled in. Admins get 403. |