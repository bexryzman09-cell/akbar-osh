const API = import.meta.env.VITE_API_URL;

async function post(path, body) {
  // демо-режим, пока нет сервера
  if (!API) {
    await new Promise((r) => setTimeout(r, 900));
    return { token: "demo-token", user: { name: body.name || body.email } };
  }

  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "error");
  return data; // ожидается { token: "..." }
}

export const loginRequest = (payload) => post("/auth/login", payload);
export const registerRequest = (payload) => post("/auth/register", payload);