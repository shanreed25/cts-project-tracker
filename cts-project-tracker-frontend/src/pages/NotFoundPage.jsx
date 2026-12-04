import { Link, useLocation } from "react-router";

function NotFoundPage() {
  const location = useLocation();

  return (
    <>
      <h1>Page not found</h1>

      <p>
        There is no page at <code>{location.pathname}</code>.
      </p>

      <Link to="/">Back to dashboard</Link>
    </>
  );
}

export default NotFoundPage;
