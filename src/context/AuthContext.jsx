import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../utils/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isLoading, setIsLoading] = useState(true);

  // Re-verify session on boot
  useEffect(() => {
    const syncSession = async () => {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        try {
          const { data } = await authService.getMe();
          setUser(data);
          localStorage.setItem("user", JSON.stringify(data));
        } catch (err) {
          console.error("Session verification failed. Logged out.");
          logout();
        }
      }
      setIsLoading(false);
    };
    syncSession();
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await authService.login({ email, password });
      const { token: authToken, user: userData } = data;

      setToken(authToken);
      setUser(userData);

      localStorage.setItem("token", authToken);
      localStorage.setItem("user", JSON.stringify(userData));

      return userData;
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        "Invalid credentials or synchronization error.";
      throw msg;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const isAdmin = user?.role === "admin";
  const isAuditor = user?.name?.includes("[AUDITOR]");

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, isAdmin, isAuditor, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
