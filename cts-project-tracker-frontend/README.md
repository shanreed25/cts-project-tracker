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


| Path        | Page           | Who can see it  | If not allowed          | Status      |
| :---------- | :------------- | :-------------- | :---------------------- | :---------- |
| `/`         | `HomePage`     | Logged in       | Redirect to `/login`    | placeholder |
| `/login`    | `LoginPage`    | Logged out      | Redirect to `/`         | Done        |
| `/register` | `RegisterPage` | Logged out      | Redirect to `/`         | placeholder |
| `/admin`    | `AdminPage`    | Admins          | Redirect to `/`         | placeholder |
| `*`         | `NotFoundPage` | Logged in       | Redirect to `/login`    | placeholder |

- `BrowserRouter` wraps the app in `src/main.jsx`, and the routes are defined in `src/App.jsx`.
- Every route is nested inside a layout route that renders `NavBar`; the current page appears in NavBar's `<Outlet />`.
- Nav links use `<NavLink>`, so the page does not reload and React state is kept.

## Login state

- On login, the token and user are saved to localStorage (`token`, `user`), and `App` keeps the user in state.
- `App` reads the saved user on load, so a refresh keeps the user logged in.
- Log out removes both localStorage keys and sets the user to `null`.
- The `/admin` check in the frontend only hides the page; the backend enforces the admin role on every admin request.


## Folder structure

```
src/
  main.jsx        renders App inside BrowserRouter
  App.jsx         user state, logout, and route definitions
  components/     
  pages/       
  utils/api.js    
```