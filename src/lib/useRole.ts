"use client";
import { useEffect, useState } from "react";

export type Role = "ADMIN" | "USER";

export function useRole() {
  const [role, setRole] = useState<Role | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setRole(d.role === "ADMIN" ? "ADMIN" : "USER"))
      .catch(() => setRole("USER"));
  }, []);

  return role;
}