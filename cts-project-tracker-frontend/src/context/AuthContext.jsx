import { createContext, useEffect, useState, useContext } from "react";
import { isTokenExpired } from "../utils/token";
import { apiRequest } from "../utils/api";

/*
  create the context object
*/
const AuthContext = createContext(null);

/*
   expiry check
   read the saved token
*/
function getSavedToken() {
  const token = localStorage.getItem("token");

  if (isTokenExpired(token)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return null;
  }

  return token;
}

export function AuthProvider({ children }) {
  //get token
  const [token, setToken] = useState(getSavedToken);
  //get user
  const [user, setUser] = useState(() =>
    token ? JSON.parse(localStorage.getItem("user")) : null,
  );
  // is someone logged in check
  const isLoggedIn = user !== null;

  /*
  save the session data, token and user
  in localstorage
  */
  function saveSession(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  async function login(email, password) {
    // data = { message, token, user }
    const data = await apiRequest("/api/users/login", {
      method: "POST",
      body: { email, password },
    });
    saveSession(data);
  }

  async function register(username, email, password) {
    const data = await apiRequest("/api/users/register", {
      method: "POST",
      body: { username, email, password },
    });
    saveSession(data);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    window.addEventListener("session-expired", logout);

    // cleanup
    return () => window.removeEventListener("session-expired", logout);
  }, []);

  const value = { token, user, isLoggedIn, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

//custom hook
export function useAuth() {
  const context = useContext(AuthContext);

  // null means this component is not inside <AuthProvider> (the createContext default)
  if (context === null) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
