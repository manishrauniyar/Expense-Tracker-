"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, clearToken, getAuthToken, saveToken } from "@/lib/api";
import type { User } from "@/types";

type AuthResponse = {
  user: User;
  token: string;
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  signup: (payload: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMe() {
      const savedToken = getAuthToken();
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const me = await api<User>("/auth/me", {}, savedToken);
        setUser(me);
        setToken(savedToken);
      } catch {
        clearToken();
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    }

    loadMe();
  }, []);

  async function login(payload: { email: string; password: string }) {
    const data = await api<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    }, null);
    saveToken(data.token);
    setToken(data.token);
    setUser(data.user);
    router.replace("/dashboard");
  }

  async function signup(payload: { name: string; email: string; password: string }) {
    const data = await api<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    }, null);
    saveToken(data.token);
    setToken(data.token);
    setUser(data.user);
    router.replace("/dashboard");
  }

  function logout() {
    clearToken();
    setToken(null);
    setUser(null);
    router.replace("/login");
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
