// Локальный запуск: node index.js (на Vercel не используется — там api/index.js)
import app from "./app.js";

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Akbar server: http://localhost:${PORT}`));
