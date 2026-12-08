import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import AppAuthTabs from "../components/AppAuthTabs";
import "../styles/AppAuthPages.css";

function LoginPage() {
  /*
   react state holds what is typed in each field because they are controlled inputs
   adding value={email} or value={password} makes them controlled input
   */
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // useNavigate returns a function that changes the URL
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);

      navigate("/");
    } catch (err) {
      setError(err.message); // err.message is the backend's message, like "Incorrect email or password"
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-auth-page">
      <div className="app-auth-card">
        <AppAuthTabs />

        <div className="app-auth-card-body">
          <h1 className="app-auth-title">Welcome back</h1>
          <p className="app-auth-subtitle">Please Log In</p>

          <form className="app-auth-form" onSubmit={handleSubmit}>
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

            <div>
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                className="form-input"
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="message message-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary app-auth-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="app-auth-switch">
            Don't have an account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
