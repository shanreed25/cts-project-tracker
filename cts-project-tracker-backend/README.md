# CTS Project Tracker: Backend
**A backend REST API that handles user accounts, project management, and individual tasks.**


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