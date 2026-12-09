# CTS Project Tracker (Frontend)
**The React frontend for CTS Project Tracker, a full-stack MERN application. CTS Project Tracker is a custom project built for Creative Tech Studio, a youth coding and AI program. Users register, log in, create projects, and track each project's tasks through To Do, In Progress, and Done. Admins manage user roles and class rosters, and instructors see the rosters assigned to them.**


## Live site
- [App](https://cts-project-tracker-frontend.onrender.com/)

## Features
 
- **Accounts:** register, log in, and log out. New accounts are always students.
- **Sessions:** the JWT is saved and sent with every request. An expired session logs the user out when the app loads or when the API returns 401.
- **Projects:** create, view, edit, and delete your own projects. The dashboard shows each project as a card with a progress bar.
- **Tasks:** create, edit, and delete tasks inside a project. Tasks are shown in three status columns, and a status dropdown saves right away.
- **User management (admins):** role counts and a table of every user, with a dropdown to change each role.
- **Rosters (extra):** admins create classes, choose students, and assign an instructor. Instructors see their own rosters.
- **Light and dark themes** with a toggle, and a responsive layout for phone, tablet, and desktop.
 
## Tech stack
 
| Package | Used for |
| :-- | :-- |
| `react`, `react-dom` (19) | The UI |
| `react-router` (8) | Pages, links, and redirects |
| `vite`, `@vitejs/plugin-react` | Dev server and build |
| `oxlint` | Linting |
 
## Run it locally
 
The frontend needs the backend running. Set up the backend first by following `cts-project-tracker-backend/README.md`
 
1. Clone the repository and open the frontend folder
 
2. Install the packages: `npm install`
 
3. Copy `.env.example` to `.env`
 
4. Start the backend, then start the frontend: `npm run dev`
 
5. Open `http://localhost:5173`
 - Vite reads `VITE_API_URL` only when it starts, so restart `npm run dev` after changing `.env`.

## API endpoints
 
**The frontend calls the backend's REST API. Find More Details About The API Endpoints [here](../cts-project-tracker-backend/README.md)**
 
| Group | Endpoints |
| :-- | :-- |
| Users | `POST /api/users/register`, `POST /api/users/login`, `GET /api/users`, `PATCH /api/users/:id/role` |
| Projects | `POST`, `GET /api/projects`, and `GET`, `PUT`, `DELETE /api/projects/:id` |
| Tasks | `POST`, `GET /api/projects/:projectId/tasks`, and `PUT`, `DELETE /api/tasks/:taskId` |
| Rosters (extra) | `POST`, `GET /api/rosters`, `PUT /api/rosters/:id/students`, `PUT /api/rosters/:id/instructor`, `GET /api/rosters/mine` |

> 

## Routes

**All routes are nested inside one layout route that renders `AppLayout` (header, sidebar, and page area). Each route shows its page or redirects with `<Navigate>`.**
 
| Path | Page | Who can see it | Otherwise |
| :-- | :-- | :-- | :-- |
| `/` | `HomePage` (dashboard) | Logged in | Redirect to `/login` |
| `/login` | `LoginPage` | Logged out | Redirect to `/` |
| `/register` | `RegisterPage` | Logged out | Redirect to `/` |
| `/projects/:id` | `ProjectDetailsPage` | Logged in | Redirect to `/login` |
| `/admin` | `AdminPage` | Admins | Redirect to `/` |
| `/admin/rosters` | `RostersPage` (extra) | Admins | Redirect to `/` |
| `/rosters` | `InstructorRostersPage` (extra) | Instructors | Redirect to `/` |
| `*` | `NotFoundPage` | Logged in | Redirect to `/login` |
 
> The admin and instructor checks only hide pages. The backend checks the role on every request.
 
## State management
 
- **Global auth state** lives in a Context. `AuthProvider` in `src/context/AuthContext.jsx` holds `token` and `user`, saves them in localStorage, and provides `isLoggedIn`, `login`, `register`, and `logout`. Components read the session with `useAuth()`, so no auth data is passed as props.
- **Session expiry:** an expired token is cleared before the first render. During use, `apiRequest` fires a `session-expired` event on a 401, and `AuthProvider` logs the user out.
- **Local state** with `useState` covers forms, lists, loading, and errors. Lists are updated with new arrays (`[...prev, item]`, `.map`, `.filter`) and are never changed in place.
- **Loading and error messages** appear on every page and form, and errors are shown with `role="alert"`.
 
## Custom hooks
 
| Hook | What it does |
| :-- | :-- |
| `useAuth()` | Returns the session and the login, register, and logout functions |
| `useTheme()` | Returns `theme` and `toggleTheme`, sets `data-theme` on `<html>`, and saves the choice |
| `useFetch(path)` | Loads data from one API path and returns `{ data, setData, loading, error }`. Ignores a response that arrives after the page changed. |
 
## Folder structure
 
```
src/
  main.jsx            renders App inside StrictMode, BrowserRouter, and AuthProvider
  App.jsx             the route definitions
  index.css           theme tokens and shared classes
  context/            AuthContext (AuthProvider and useAuth)
  hooks/              useTheme, useFetch
  utils/              apiRequest, isTokenExpired, constants, getPercent
  pages/              one file per page
  components/         layout, forms, modals, and task items
  styles/             one CSS file per page or component
```
 
## Styling and responsive layout
 
- Uses the Creative Tech Studio logo colors (orange, cyan, purple) and the Lexend font.
- Colors, spacing, and sizes are CSS custom properties in `src/index.css`, with values for the light and dark themes.
- An inline script in `index.html` sets the saved theme before the app loads, so a light theme does not flash dark on refresh.
- The layout is mobile first. At 640px the header shows the full app name and project cards use two columns. At 1024px the sidebar becomes a fixed column and the task columns sit side by side.
- Edit forms use native `<dialog>` modals.
 
## Deployment
 
The frontend is deployed on Render as a Static Site.
 
- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`
- **Environment variable:** `VITE_API_URL` set to the backend URL. Vite bakes the variable in at build time, so set it before the build.
- **Rewrite rule:** `/*` to `/index.html`, so React Router pages load when the browser is refreshed.