import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import AppAuthTabs from "../components/AppAuthTabs";
import "../styles/AppAuthPages.css";

function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { register } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors([]);

    // because the backend doesn't know about confirmPassword
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await register(username, email, password);

      navigate("/");
    } catch (err) {
      setError(err.message);
      //some errors have no `errors` property
      setFieldErrors(err.errors || []);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-auth-page">
      <div className="app-auth-card">
        <AppAuthTabs />

        <div className="app-auth-card-body">
          <h1 className="app-auth-title">Create your account</h1>
          <p className="app-auth-subtitle">Join Creative Tech Studio.</p>

          <form className="app-auth-form" onSubmit={handleSubmit}>
            <div>
              <label className="form-label" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                className="form-input"
                placeholder="Pick a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* minLength and maxLength match the User model;
                this catches a wrong length before the request is sent */}
            <div>
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                className="form-input"
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                maxLength={72}
                required
              />
            </div>

            <div>
              <label className="form-label" htmlFor="confirmPassword">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                className="form-input"
                type="password"
                placeholder="Re-enter Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <p className="app-auth-note">
              New accounts start as students. Only an admin can change your
              role.
            </p>

            {error && (
              <div className="message message-error" role="alert">
                <p className="app-auth-error-text">{error}</p>
                {fieldErrors.length > 0 && (
                  <ul className="app-auth-error-list">
                    {fieldErrors.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary app-auth-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="app-auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
