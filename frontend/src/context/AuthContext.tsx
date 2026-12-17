import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchCurrentUser, loginUser, registerUser } from "../api/services";
import { User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("atelier_v_access_token");
    if (!token) {
      setLoading(false);
      return;
    }
    fetchCurrentUser()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("atelier_v_access_token");
        localStorage.removeItem("atelier_v_refresh_token");
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await loginUser({ email, password });
    localStorage.setItem("atelier_v_access_token", res.tokens.access);
    localStorage.setItem("atelier_v_refresh_token", res.tokens.refresh);
    setUser(res.user);
  };

  const register = async (payload: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }) => {
    const res = await registerUser(payload);
    localStorage.setItem("atelier_v_access_token", res.tokens.access);
    localStorage.setItem("atelier_v_refresh_token", res.tokens.refresh);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem("atelier_v_access_token");
    localStorage.removeItem("atelier_v_refresh_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

