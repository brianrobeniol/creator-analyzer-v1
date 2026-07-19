import type { AuthResponse, Report, SavedProject } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail ?? "Request failed");
  }

  return response.json() as Promise<T>;
}

export function createUser(input: { name: string; email: string; password: string }) {
  return request<AuthResponse>("/api/create-user", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function login(input: { email: string; password: string }) {
  return request<AuthResponse>("/api/login", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function analyzeCreator(creatorUrl: string, token: string) {
  return request<Report>(
    "/api/analyze",
    {
      method: "POST",
      body: JSON.stringify({ creator_url: creatorUrl, save: true })
    },
    token
  );
}

export function getHistory(token: string) {
  return request<SavedProject[]>("/api/history", {}, token);
}

