export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function getToken() {
  return document.cookie.match(/(?:^|; )token=([^;]*)/)?.[1] || "";
}

export function setToken(token) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `token=${token}; Path=/; Max-Age=${token ? 604800 : 0}; SameSite=Lax${secure}`;
}

export async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(API + path, {
    ...options,
    headers: { ...options.headers, ...(token && { Authorization: `Bearer ${token}` }) },
  });
  if (res.status === 401 && !path.startsWith("/api/auth/")) {
    setToken("");
    location.href = "/login";
  }
  return res;
}

export async function api(path, options) {
  const res = await request(path, options);
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || (typeof data.detail === "string" ? data.detail : "Periksa kembali isian"));
  return data;
}
