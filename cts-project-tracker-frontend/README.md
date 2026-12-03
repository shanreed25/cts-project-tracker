# CTS Project Tracker (Frontend)
**A React app for the CTS Project Tracker API: user accounts, projects, and tasks.**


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

| Path        | Page           | Who can see it  | If not allowed          | Status      |
| :---------- | :------------- | :-------------- | :---------------------- | :---------- |
| `/`         | `HomePage`     | Logged in       | Redirect to `/login`    | placeholder |
| `/login`    | `LoginPage`    | Logged out      | Redirect to `/`         | Done        |
| `/register` | `RegisterPage` | Logged out      | Redirect to `/`         | placeholder |
| `/admin`    | `AdminPage`    | Admins          | Redirect to `/`         | Done        |
| `*`         | `NotFoundPage` | Logged in       | Redirect to `/login`    | placeholder |

- `BrowserRouter` wraps the app in `src/main.jsx`, and the routes are defined in `src/App.jsx`.
- Every route is nested inside a layout route that renders `NavBar`; the current page appears in NavBar's `<Outlet />`.
- Nav links use `<NavLink>`, so the page does not reload and React state is kept.

## Login state

- On login, the token and user are saved to localStorage (`token`, `user`), and `App` keeps the user in state.
- `App` reads the saved user on load, so a refresh keeps the user logged in.
- Log out removes both localStorage keys and sets the user to `null`.
- The `/admin` check in the frontend only hides the page; the backend enforces the admin role on every admin request.
- `App` passes the user to pages that need it as props (for example `currentUser` on `AdminPage`).

## Admin page

- Lists every user (username, email, role) from `GET /api/users`.
- Each user's role has a dropdown; changing it sends `PATCH /api/users/:id/role` and updates that row with the user the backend returns.
- The logged-in admin's own dropdown is disabled, since the backend does not let an admin remove their own admin role.
- A role change applies the next time that user logs in, because the role is stored in their token.
- The role list in `AdminPage.jsx` (`ROLES`) is a copy of `ROLES` in the backend's `models/User.js`. Update both if the roles change.

## Folder structure

```
src/
  main.jsx        renders App inside BrowserRouter
  App.jsx         user state, logout, and route definitions
  components/
  pages/
  utils/api.js
```