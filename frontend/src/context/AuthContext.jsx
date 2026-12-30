import { createContext, useContext, useState } from "react";

import authService from "../services/authService";
import { clearCachedProfile } from "../utils/profileCache";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("hirenest_user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      localStorage.removeItem("hirenest_user");
      localStorage.removeItem("hirenest_token");
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("hirenest_token"),
  );

  const [loading, setLoading] = useState(false);

  // Login
  const login = async (credentials) => {
    setLoading(true);

    try {
      const data = await authService.login(credentials);

      if (!data.success || !data.token || !data.user) {
        throw new Error(data.message || "Login failed");
      }

      clearCachedProfile();
      localStorage.setItem("hirenest_token", data.token);
      localStorage.setItem("hirenest_user", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);

      return data;
    } finally {
      setLoading(false);
    }
  };

  // Register
  const register = async (userData) => {
    setLoading(true);

    try {
      return await authService.register(userData);
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("hirenest_token");
    localStorage.removeItem("hirenest_user");
    clearCachedProfile();
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = Boolean(user && token);

  const updateUser = (updates) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;

      const updatedUser = { ...currentUser, ...updates };

      localStorage.setItem("hirenest_user", JSON.stringify(updatedUser));

      return updatedUser;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
