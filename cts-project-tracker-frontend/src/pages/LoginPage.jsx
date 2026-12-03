import { useState } from 'react';
import { useNavigate } from 'react-router';
import { apiRequest } from '../utils/api.js';

function LoginPage({setUser}) {
  /*
   react state holds what is typed in each field because they are controlled inputs
   adding value={email} or value={password} makes them controlled input
   */
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // useNavigate returns a function that changes the URL
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      //data holds { message, token, user }
      const data = await apiRequest('/api/users/login', {
        method: 'POST',
        body: { email, password },
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // updates the App state and makes App re-render with isLoggedIn true
      setUser(data.user);

      navigate('/');
    } catch (err) {
      setError(err.message);// err.message is the backend's message, like "Incorrect email or password"
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Log in</h1>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </>
  );
}

export default LoginPage;