# CTS Project Tracker (Frontend)
**A React app for the CTS Project Tracker API with user accounts, projects, and tasks.**


## Technologies

- React 19 with Vite
- React Router (`react-router`)


## Getting started

> The backend must be running first (see the backend README).

```
cp .env.example .env
npm install
npm run dev
```

**The app runs at `http://localhost:5173`**

| Variable       | What it is                                          |
| :------------- | :-------------------------------------------------- |
| `VITE_API_URL` | Backend base URL, `http://localhost:3000` in dev    |

Vite reads `.env` only when it starts, so restart `npm run dev` after changing it.

## Routes

| Path            | Page                 | Who can see it  | If not allowed          | Status      |
| :-------------- | :------------------- | :-------------- | :---------------------- | :---------- |
| `/`             | `HomePage`           | Logged in       | Redirect to `/login`    | In Progress |
| `/login`        | `LoginPage`          | Logged out      | Redirect to `/`         | Done        |
| `/register`     | `RegisterPage`       | Logged out      | Redirect to `/`         | Done        |
| `/admin`        | `AdminPage`          | Admins          | Redirect to `/`         | Done        |
| `/admin/rosters` | `RostersPage`       | Admins          | Redirect to `/`         | In Progress |
| `/projects/:id` | `ProjectDetailsPage` | Logged in       | Redirect to `/login`    | Done        |
| `*`             | `NotFoundPage`       | Logged in       | Redirect to `/login`    | Done |

- `BrowserRouter` wraps the app in `src/main.jsx`, and the routes are defined in `src/App.jsx`.
- Every route is nested inside a layout route that renders `NavBar`; the current page appears in NavBar's `<Outlet />`.
- Nav links use `<NavLink>`, so the page does not reload and React state is kept.

## Login state

- `AuthProvider` in `src/context/AuthContext.jsx` holds the token and user in state and saves them to localStorage (`token`, `user`), so a refresh keeps the user logged in.
- Components get the session with the `useAuth()` hook: `token`, `user`, `isLoggedIn`, `login`, `register`, and `logout`. No auth data is passed as props, and only `AuthContext.jsx` reads or writes localStorage.
- `login` and `register` call the API and save the session. They do not catch errors, so the Login and Register pages still show the backend's message.
- Log out removes both localStorage keys and sets the token and user to `null`.
- An expired token logs the user out: `AuthProvider` checks the token's expiry time when the app loads, and logs out when any request with a token gets a 401.
- The `/admin` check in the frontend only hides the page; the backend enforces the admin role on every admin request.

## Register page

- Sends username, email, and password to `POST /api/users/register`. Every new account is a student.
- The confirm password field is only checked in the browser.
- `minLength` and `maxLength` on the password input match the User model (8 to 72 characters).
- On success, the new user is logged in right away and sent to `/`.
- If the backend rejects the form, the page shows its message, plus a list of field messages for validation errors.


## Home page (dashboard)

- Greets the user and lists their own projects from `GET /api/projects`. The backend only returns projects the user owns.
- `NewProjectForm` (in `src/components/`) creates a project with `POST /api/projects`. Name and description are both required.
- After the backend saves the project, the form calls HomePage's `onProjectCreated` prop with it, and HomePage adds it to the list without loading the list again.
- Planned: the dashboard will look different for each role (admin, instructor, student). Every role keeps their own project list.


## Project details page

- Opened from a project name on the dashboard. Reads the project id from the URL with `useParams`.
- Loads the project (`GET /api/projects/:id`) and its tasks (`GET /api/projects/:projectId/tasks`) at the same time with `Promise.all`.
- Edit project opens `EditProjectModal`, which sends `PUT /api/projects/:id` with the name and description. The page shows the saved project when the backend responds.
- Delete project asks for confirmation, sends `DELETE /api/projects/:id` (the backend also deletes the project's tasks), then goes to the dashboard. The Back button does not return to the deleted project.
- `NewTaskForm` adds a task with `POST /api/projects/:projectId/tasks`.
- Each task is a `TaskItem`: the status dropdown saves right away with `PUT /api/tasks/:taskId`, Edit opens `EditTaskModal` to change the title, description, and status, and Delete asks for confirmation and sends `DELETE /api/tasks/:taskId`.
- A failed project delete shows its message under the buttons and keeps the project on screen.

## Admin page

- Lists every user (username, email, role) from `GET /api/users`.
- Each user's role has a dropdown; changing it sends `PATCH /api/users/:id/role` and updates that row with the user the backend returns.
- The logged-in admin's own dropdown is disabled, since the backend does not let an admin remove their own admin role.
- A role change applies the next time that user logs in, because the role is stored in their token.
- The role list in `utils/constants.js` (`ROLES`) is a copy of `ROLES` in the backend's `models/User.js`. Update both if the roles change.

## Rosters page

- Opened from the Rosters link under ADMIN in the sidebar, at `/admin/rosters`. Admins only; the backend enforces the role on every roster request.
- `NewRosterForm` creates a roster with `POST /api/rosters` (the class name). It calls the page's `onRosterCreated` prop, and the page puts the new roster at the top of the list. After a refresh the list is in A to Z order.
- The list comes from `GET /api/rosters` and shows the class name, the instructor ("No instructor yet" until one is assigned), and the number of students.
- Manage students opens `RosterStudentsModal`:
  - It loads every user from `GET /api/users` and keeps the students.
  - A search box filters the list by username or email. Students ticked and then hidden by the search stay selected, and "N selected" is announced to screen readers (`role="status"`).
  - Saved students who are no longer students (for example a promoted user) are dropped from the selection when the list loads, so Save does not fail.
  - If the student list cannot load, Save is disabled.
  - Save sends `PUT /api/rosters/:id/students`, then the page swaps in the updated roster and closes the modal.
- The form stays on screen if the list request fails, so one failed request does not hide the whole page.

## Errors

- `apiRequest` in `src/utils/api.js` throws an `Error` when the response is not OK. `err.message` is the backend's message, and `err.errors` is the list of validation messages (or an empty array).
- Each page or form catches the error, saves the message in state, and shows it with `role="alert"`.

## Folder structure

```
src/
  main.jsx        renders App inside BrowserRouter
  App.jsx         user state, logout, and route definitions
  context/
    AuthContext.jsx    AuthProvider and the useAuth hook
  components/
    NavBar.jsx
    NewProjectForm.jsx
    EditProjectModal.jsx
    NewRosterForm.jsx
    RosterStudentsModal.jsx
    NewTaskForm.jsx
    TaskItem.jsx
    EditTaskModal.jsx
  pages/
    HomePage.jsx
    AdminPage.jsx
    RostersPage.jsx
    RegisterPage.jsx
    LoginPage.jsx
    NotFoundPage.jsx
    ProjectDetailsPage.jsx
  utils/
    api.js
    constants.js
    token.js
```

#### [Style Guide](./CTS-Style-Guide.html)