import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../api/axiosInstance";

const AuthContext = createContext(null);

const parseStoredJson = (key) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (_error) {
    localStorage.removeItem(key);
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = parseStoredJson("dealhub_auth");
    if (saved) {
      setUser(saved);
    }
    setLoading(false);
  }, []);

  const saveUser = (authPayload) => {
    localStorage.setItem("dealhub_auth", JSON.stringify(authPayload));
    setUser(authPayload);
  };

  const register = async (payload) => {
    const response = await axiosInstance.post("/auth/register", payload);
    saveUser(response.data.data);
    toast.success("Registration successful");
    return response.data.data;
  };

  const login = async (payload) => {
    const response = await axiosInstance.post("/auth/login", payload);
    saveUser(response.data.data);
    toast.success("Welcome back");
    return response.data.data;
  };

  const logout = () => {
    localStorage.removeItem("dealhub_auth");
    setUser(null);
    toast.info("Logged out");
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user?.token),
      isAdmin: user?.role === "admin",
      register,
      login,
      logout,
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
