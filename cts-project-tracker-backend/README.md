# CTS Project Tracker: Backend
**A backend REST API that handles user accounts, project management, and individual tasks.**


### Requirements

- Node.js 20 or newer
- A MongoDB Atlas cluster (or any MongoDB database) and its connection string

### Steps

1. Clone the repository and open the backend folder:

   ```bash
   git clone https://github.com/shanreed25/cts-project-tracker.git
   cd cts-project-tracker/cts-project-tracker-backend
   ```

2. Install the dependencies: `npm install`


3. Create your `.env` file from the example and fill in the values (see "Environment variables" below)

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



## Environment variables

Copy `.env.example` to `.env` and fill in the values.

| Variable         | What it is                                                     |
| :--------------- | :------------------------------------------------------------- |
| `MONGO_URI`      | MongoDB Atlas connection string                                |
| `PORT`           | Port the API runs on (default `3000`)                          |
| `JWT_SECRET`     | Long random string used to sign tokens                         |
| `JWT_EXPIRES_IN` | How long a token lasts, such as `1h`                           |
| `CLIENT_URL`     | Frontend URL allowed by CORS, `http://localhost:5173` in dev (no trailing slash) |



## Data models

### User

| Field      | Type   | Rules                                                           |
| :--------- | :----- | :-------------------------------------------------------------- |
| `username` | String | required, unique, trimmed                                       |
| `email`    | String | required, unique, lowercase, valid format                       |
| `password` | String | required, min 8 characters, max 72 characters, hashed            |
| `role`     | String | one of `admin`, `instructor`, `student`; defaults to `student`  |

- The password field uses `select: false` which means it is excluded from queries, and it isn't returned unless you ask for it with `.select('+password')`


### Roster

A roster is a class: a name, one instructor, and a list of students. A student can be in more than one roster.

| Field        | Type                       | Rules                                                      |
| :----------- | :------------------------- | :--------------------------------------------------------- |
| `name`       | String                     | required, unique, trimmed (the class name, such as `RTT-44`) |
| `instructor` | ObjectId ref `User`        | optional, so a roster can exist before it has an instructor |
| `students`   | Array of ObjectId ref `User` | empty by default                                           |

### Project

| Field         | Type                  | Rules                          |
| :------------ | :-------------------- | :----------------------------- |
| `name`        | String                | required, trimmed              |
| `description` | String                | required, trimmed                      |
| `user`        | ObjectId ref `User`   | required, set from `req.user`  |

### Task

| Field         | Type                     | Rules                                                  |
| :------------ | :----------------------- | :----------------------------------------------------- |
| `title`       | String                   | required, trimmed                                      |
| `description` | String                   | required, trimmed                                              |
| `status`      | String                   | enum: `To Do`, `In Progress`, `Done`; default `To Do`  |
| `project`     | ObjectId ref `Project`   | required, set from the `:projectId` route parameter    |


## API endpoints

### Users

| Method | Endpoint              | Description                                      | Success |
| :----- | :-------------------- | :----------------------------------------------- | :------ |
| POST   | `/api/users/register` | Create a user                                    | 201     |
| POST   | `/api/users/login`    | Verify email and password                        | 200     |
| GET    | `/api/users`          | List all users (admin only)                      | 200     |
| PATCH  | `/api/users/:id/role` | Change a user's role (admin only)                | 200     |

- Register body: `{ "username": "...", "email": "...", "password": "..." }`
- Register response: `{ "token": "......", "user": {....} }`
- Login body: `{ "email": "...", "password": "..." }`
- Login response: `{ "message": "Login successful","token": "......", "user": {....} }`
- Change role body: `{ "role": "admin" | "instructor" | "student" }`
- Change role response: the updated user `{....}`
- `GET /api/users` and `PATCH /api/users/:id/role` need a token from an admin account. Other roles get `403`.
- An admin cannot remove their own admin role (`400`).


### Rosters
> Token required on every route, and every route is admin only (other roles get `403`)

| Method | Endpoint                     | Description                                              | Success |
| :----- | :--------------------------- | :------------------------------------------------------- | :------ |
| POST   | `/api/rosters`               | Create an empty roster with a class name                 | 201     |
| GET    | `/api/rosters`               | List every roster, A to Z by name, with the instructor and students filled in | 200     |
| PUT    | `/api/rosters/:id/students`  | Replace the roster's student list                        | 200     |

- Create body: `{ "name": "RTT-44" }`. Only `name` is read. A missing name returns `400` with a validation message, and a repeated name returns `400` ("A class with this name already exists").
- List response: an array of rosters. `instructor` and each item in `students` contain only `_id`, `username`, and `email`. `instructor` is missing until one is assigned.
- Set students body: `{ "studentIds": ["<id>", "<id>"] }`. An empty array clears the roster.
  - `studentIds` must be an array of strings (`400` otherwise), and repeated ids are removed.
  - Every id must belong to a user with the `student` role (`400` "Every id must belong to a student").
  - An invalid id returns `400` ("Invalid id"), and an unknown roster returns `404`.
  - The response is the updated roster, with the instructor and students filled in.

### Projects
> Token required on every route

| Method | Endpoint            | Description                                                                | Success     |
| :----- | :------------------ | :------------------------------------------------------------------------- | :---------- |
| POST   | `/api/projects`     | Create a project for the logged in user                                    | 201         |
| GET    | `/api/projects`     | List only the projects that belong to the logged in user                   | 200         |
| GET    | `/api/projects/:id` | Get one project that belong to the logged in user                          | 200         |
| PUT    | `/api/projects/:id` | Update a project that belong to the logged in user                         | 200         |
| DELETE | `/api/projects/:id` | Delete a project (and all its tasks) that belongs to the logged in user    | 200         |


### Tasks
> Token required on every route

| Method | Endpoint                         | Description                                                      | Success |
| :----- | :------------------------------- | :--------------------------------------------------------------- | :------ |
| POST   | `/api/projects/:projectId/tasks` | Create a task in a project for the logged in user                | 201     |
| GET    | `/api/projects/:projectId/tasks` | List all tasks in a project that belong to the logged in user    | 200     |
| PUT    | `/api/tasks/:taskId`             | Update a task that belong to the logged in user                  | 200     |
| DELETE | `/api/tasks/:taskId`             | Delete a task that belong to the logged in user                  | 200     |



## Roles

> Every user has a `role` of `admin`, `instructor`, or `student`. To add a `role` of `admin`, `instructor` the user must already be registered

- New accounts from `/api/users/register` are always `student`. A `role` sent in the register body is ignored.
- Only an admin can change a user's role, using `PATCH /api/users/:id/role`.
- The role is stored in the login token. After a role change, the user has to log in again for the new role to apply.

| Status | Meaning                                              |
| :----- | :--------------------------------------------------- |
| 401    | No token, or the token is invalid or expired         |
| 403    | Logged in, but the account's role is not allowed     |


## Scripts

### Set a user's role

> Sets the role of an existing user from the command line. Use this to create the first admin, since the role route itself requires an admin.
- `npm run set-role -- <email> <admin|instructor|student>`