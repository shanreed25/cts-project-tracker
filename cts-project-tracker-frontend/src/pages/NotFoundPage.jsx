import { Link, useLocation } from "react-router";
import "../styles/NotFoundPage.css";

function NotFoundPage() {
  const location = useLocation();

  return (
    <div className="not-found">
      <h1 className="not-found-title">Page not found</h1>

      <p className="not-found-text">
        There is no page at{" "}
        <code className="not-found-path">{location.pathname}</code>.
      </p>

      {/* a link styled as a button: .btn has text-decoration: none for this case */}
      <Link className="btn btn-primary" to="/">
        Back to dashboard
      </Link>
    </div>
  );
}

export default NotFoundPage;
