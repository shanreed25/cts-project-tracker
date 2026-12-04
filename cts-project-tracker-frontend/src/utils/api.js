/*
  function for every request to the backend
  the token is added as an Authorization header when given
  usage:
  apiRequest('/api/users/login', {
      method: 'POST',
      body: { email, password },
    });
*/

const BASE_API_URL = import.meta.env.VITE_API_URL;

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = {};

  // only send Content-Type if there is a body
  if (body) {
    headers["Content-Type"] = "application/json";
  }

  // authMiddleware expects a "Bearer <token>"
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  /*
    path is the URL after the domain, like '/api/users/login'
    this becomes http://localhost:3000/api/...
  */
  const response = await fetch(`${BASE_API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    /*
     401 from authMiddleware means the token is missing, invalid, or expired
    */
    if (response.status === 401 && token) {
      // a custom event on window; App listens for this name
      window.dispatchEvent(new Event("session-expired"));
    }
    const error = new Error(data.message || "Something went wrong");
    /* 
    validation failures send an array of messages, one for each field
    user data.errors so the form can show exactly what went wrong
    */
    error.errors = data.errors || [];
    throw error;
  }

  return data;
}
