import { useState } from "react";
import { api } from "../api/client";

export function useAuthVm() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  async function register(email: string, password: string) {
    await api("/api/register", { method: "POST", body: JSON.stringify({ email, password }) });
  }

  async function login(email: string, password: string) {
    const r = await api<{ token: string; email: string }>("/api/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(r.token);
    setEmail(r.email);
  }

  async function logout() {
    await api("/api/logout", { method: "POST" }, token ?? undefined);
    setToken(null);
    setEmail(null);
  }

  return { token, email, register, login, logout };
}
