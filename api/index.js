// Vercel: вся серверная часть — одна функция, /api/* перенаправляется сюда (см. vercel.json)
import app from "../server/app.js";

export default app;
