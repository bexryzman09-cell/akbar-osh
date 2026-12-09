import Cookies from "js-cookie";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export const session = {
  save(token, user, remember = true) {
    Cookies.set("token", token, remember ? { expires: 30 } : undefined);
    localStorage.setItem("user", JSON.stringify(user));
  },
  user() {
    try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
  },
  setUser(user) { localStorage.setItem("user", JSON.stringify(user)); },
  clear() { Cookies.remove("token"); localStorage.removeItem("user"); },
};

export async function api(path, { method = "GET", body } = {}) {
  const token = Cookies.get("token");
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Нет связи с сервером. Запущен ли server?");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) session.clear();
  if (!res.ok) throw new Error(data.message || "Ошибка");
  return data;
}