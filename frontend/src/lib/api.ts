export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
export const TOKEN_KEY = "spendwise_token";

export type AuthPayload<T> = {
  success: boolean;
  data: T;
  message?: string;
  errors?: unknown;
};

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  document.cookie = `${TOKEN_KEY}=${token}; Max-Age=${60 * 60 * 24 * 7}; Path=/; SameSite=Lax`;
}

export function clearToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  document.cookie = `${TOKEN_KEY}=; Max-Age=0; Path=/; SameSite=Lax`;
}

export async function api<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  const authToken = token === undefined ? getAuthToken() : token;
  if (authToken) headers.set("Authorization", `Bearer ${authToken}`);

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const json = (await res.json().catch(() => ({}))) as AuthPayload<T>;
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "API request failed");
  }

  return json.data as T;
}
