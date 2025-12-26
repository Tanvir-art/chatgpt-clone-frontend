"use client";

import { authAPI } from "@/services/api";
import { createContext, useContext, useEffect, useState } from "react";

/* =========================
   TYPES
========================= */

type User = {
  _id: string;
  name: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (data: { email: string; password: string }) => Promise<any>;
  signup: (data: { name: string; email: string; password: string }) => Promise<any>;
  logout: () => void;
};

/* =========================
   CONTEXT
========================= */

const AuthContext = createContext<AuthContextType | null>(null);

/* =========================
   PROVIDER
========================= */

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  /**
   *  Rehydrate user on page refresh
   */
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await authAPI.me();
        console.log("Rehydrated user:", res);
        setUser(res?.data || res);
      } catch (err) {
        console.error("Auth rehydrate failed", err);
        localStorage.removeItem("access_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  /**
   *  Login
   */
  const login = async (data: { email: string; password: string }) => {
    const res = await authAPI.login(data);
    console.log("Login response:", res);

    // backend must return token
    if (res?.token) {
      localStorage.setItem("access_token", res.token);
    }

    setUser(res?.data || res);
    return res;
  };

  /**
   *  Signup
   */
  const signup = async (data: { name: string; email: string; password: string }) => {
    const res = await authAPI.signup(data);
    return res;
  };

  /**
   *  Logout
   */
  const logout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* =========================
   HOOK
========================= */

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
