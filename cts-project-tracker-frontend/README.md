# CTS Project Tracker (Frontend)
**A React app for the CTS Project Tracker API: user accounts, projects, and tasks.**


## Technologies

- React 19 with Vite
- React Router (`react-router`)


## Getting started

```
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

| Script            | What it does                              |
| :---------------- | :---------------------------------------- |
| `npm run dev`     | Start the development server              |
| `npm run build`   | Build the app for production into `dist/` |
| `npm run preview` | Serve the production build locally        |
| `npm run lint`    | Check the code with Oxlint                |


## Routes

| Path        | Page           | Status       |
| :---------- | :------------- | :----------- |
| `/`         | `HomePage`     | placeholder  |
| `/login`    | `LoginPage`    | placeholder  |
| `/register` | `RegisterPage` | placeholder  |
| `/admin`    | `AdminPage`    | placeholder  |
| `*`         | `NotFoundPage` | placeholder  |

- `BrowserRouter` wraps the app in `src/main.jsx`, and the routes are defined in `src/App.jsx`.
- Page components live in `src/pages/`.
- Links between pages use `<Link>` instead of `<a>`, so the page does not reload and React state is kept.


## Folder structure

```
src/
  main.jsx        renders App inside BrowserRouter
  App.jsx         navigation and route definitions
  pages/          one component per page
```