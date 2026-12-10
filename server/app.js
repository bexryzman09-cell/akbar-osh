import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import fs from "node:fs";

const {
  CLIENT_URL = "http://localhost:5173", JWT_SECRET,
  TG_TOKEN, TG_CHAT, GMAIL_USER, GMAIL_PASS, ADMIN_EMAIL = "",
  CARD_NUMBER = "", CARD_OWNER = "", DEPOSIT = "50000",
} = process.env;
if (!JWT_SECRET) throw new Error("Укажи JWT_SECRET в server/.env");

/* ---------- хранилище ---------- */
// Локально: файл data.json. На Vercel: Upstash Redis (если заданы переменные KV_REST_API_URL/TOKEN).
const FILE = "./data.json";
const KEY = "akbar-db";
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
let redis = null;
if (REDIS_URL && REDIS_TOKEN) {
  const { Redis } = await import("@upstash/redis");
  redis = new Redis({ url: REDIS_URL, token: REDIS_TOKEN });
}

const norm = (d) => {
  d ||= {};
  d.users ||= []; d.orders ||= []; d.bookings ||= []; d.promos ||= []; d.notifications ||= []; d.codes ||= {};
  for (const k of Object.keys(d.codes)) if (d.codes[k].exp < Date.now()) delete d.codes[k];
  return d;
};
const loadDb = async () =>
  norm(redis ? await redis.get(KEY) : fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : null);

let db = await loadDb();
let dirty = false;
const pending = []; // фоновые задачи (Telegram), которые нужно дождаться до ответа
const save = () => {
  if (redis) dirty = true;
  else fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
};
const flush = async () => {
  if (redis && dirty) { dirty = false; await redis.set(KEY, db); }
  await Promise.allSettled(pending.splice(0));
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- утилиты ---------- */
const err = (status, message) => Object.assign(new Error(message), { status });
const h = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((e) => {
    if (!e.status) console.error(e);
    res.status(e.status || 500).json({ message: e.status ? e.message : "Ошибка сервера" });
  });
const digits = (s) => String(s || "").replace(/\D/g, "");
const normEmail = (s) => String(s || "").trim().toLowerCase();
const normUser = (s) => String(s || "").trim().toLowerCase();
const okUser = (s) => /^[a-z0-9_.]{3,20}$/.test(s);
const okPhone = (p) => p.length === 12 && p.startsWith("998");
const roleOf = (email) =>
  ADMIN_EMAIL && email === ADMIN_EMAIL.trim().toLowerCase() ? "admin" : "user";
const pub = (u) => ({
  id: u.id, name: u.name, username: u.username || "", email: u.email, phone: u.phone, role: u.role,
  addresses: u.addresses || [],
  prefs: u.prefs || { orders: true, promo: true, news: true },
});
const sign = (u) => jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: "30d" });
const tashkent = (d = Date.now()) => new Date(new Date(d).getTime() + 5 * 3600e3).toISOString().slice(0, 10);

/* ---------- Telegram ---------- */
function tg(text) {
  if (!TG_TOKEN || !TG_CHAT) return console.log("[TG не настроен]\n" + text);
  pending.push(
    fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TG_CHAT, text }),
    }).catch((e) => console.error("tg:", e.message))
  );
}

/* ---------- Почта и коды ---------- */
const mailer = GMAIL_USER && GMAIL_PASS
  ? nodemailer.createTransport({ service: "gmail", auth: { user: GMAIL_USER, pass: GMAIL_PASS } })
  : null;

async function sendCode(to, code) {
  if (!mailer) return console.log(`[Gmail не настроен] код для ${to}: ${code}`);
  await mailer.sendMail({
    from: `"Akbar Osh" <${GMAIL_USER}>`,
    to,
    subject: `Код подтверждения Akbar Osh: ${code}`,
    text: `Ваш код: ${code}\nОн действует 10 минут.\nЕсли письма нет во «Входящих», проверьте папку «Спам».`,
    html: `<div style="font-family:Arial,sans-serif"><h2>Akbar Osh</h2><p>Ваш код подтверждения:</p><p style="font-size:32px;font-weight:bold;letter-spacing:6px">${code}</p><p>Код действует 10 минут. Никому его не сообщайте.</p></div>`,
  });
}

// коды живут в общем хранилище, чтобы работали и на Vercel
const codes = {
  get: (k) => db.codes[k],
  set: (k, v) => { db.codes[k] = v; save(); },
  delete: (k) => { delete db.codes[k]; save(); },
};

async function issue(key, email, data = {}) {
  const old = codes.get(key);
  if (old && Date.now() - old.sent < 60_000) throw err(429, "Подождите минуту перед повторной отправкой");
  const code = String(Math.floor(100000 + Math.random() * 900000));
  try { await sendCode(email, code); }
  catch (e) { console.error("mail:", e.message); throw err(502, "Не удалось отправить письмо. Проверьте email"); }
  codes.set(key, { code, exp: Date.now() + 10 * 60_000, tries: 0, sent: Date.now(), data });
}

function check(key, code) {
  const c = codes.get(key);
  if (!c || c.exp < Date.now()) throw err(400, "Код истёк. Запросите новый");
  if (++c.tries > 5) { codes.delete(key); throw err(429, "Слишком много попыток. Запросите новый код"); }
  if (c.code !== String(code).trim()) { save(); throw err(400, "Неверный код"); }
  codes.delete(key);
  return c.data;
}

/* ---------- app ---------- */
const app = express();
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

// свежие данные на каждый запрос (на Vercel может быть несколько экземпляров)
app.use(async (_req, _res, next) => {
  try { if (redis) db = await loadDb(); next(); } catch (e) { next(e); }
});
// перед ответом дожидаемся записи в хранилище и фоновых задач
app.use((_req, res, next) => {
  const send = res.json.bind(res);
  res.json = (body) => {
    flush().catch((e) => console.error("flush:", e.message)).then(() => send(body));
    return res;
  };
  next();
});

const auth = (req, _res, next) => {
  let user;
  try {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    user = db.users.find((u) => u.id === jwt.verify(token, JWT_SECRET).id);
  } catch { /* ignore */ }
  if (!user) return next(err(401, "Нужно войти в аккаунт"));
  if (user.blocked) return next(err(403, "Аккаунт заблокирован"));
  req.user = user;
  next();
};
const admin = (req, _res, next) => (req.user.role === "admin" ? next() : next(err(403, "Нет доступа")));

/* ----- уведомления и промокоды: помощники ----- */
const notify = (userId, type, title, text) => {
  db.notifications.push({ id: uid(), userId, type, title, text, createdAt: new Date().toISOString() });
  if (db.notifications.length > 2000) db.notifications.splice(0, db.notifications.length - 2000);
  save();
};
const PREF = { order: "orders", promo: "promo", news: "news" };
const visibleFor = (u) =>
  db.notifications.filter((n) => (n.userId === null || n.userId === u.id) && (u.prefs || {})[PREF[n.type]] !== false);

const promoOk = (p, userId) =>
  p.active !== false &&
  (!p.userId || p.userId === userId) &&
  (!p.expires || new Date(p.expires) > new Date()) &&
  !(p.used || []).includes(userId) &&
  !(p.maxUses && (p.used || []).length >= p.maxUses);
const findPromo = (code, userId) => {
  const p = db.promos.find((x) => x.code === String(code || "").trim().toUpperCase());
  return p && promoOk(p, userId) ? p : null;
};
const ORDER_RU = { new: "Новый", delivering: "Доставляется", done: "Выполнен", cancelled: "Отменён" };

app.get("/api/config", (_req, res) =>
  res.json({ card: { number: CARD_NUMBER, owner: CARD_OWNER }, deposit: Number(DEPOSIT) }));

/* ----- регистрация ----- */
app.post("/api/auth/register", h(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const username = normUser(req.body.username);
  const email = normEmail(req.body.email);
  const phone = digits(req.body.phone);
  const password = String(req.body.password || "");
  if (name.length < 3) throw err(400, "Введите имя и фамилию");
  if (!okUser(username)) throw err(400, "Логин: 3–20 символов, латиница, цифры, _ или .");
  if (!/^\S+@\S+\.\S+$/.test(email)) throw err(400, "Введите корректный email");
  if (!okPhone(phone)) throw err(400, "Введите номер телефона полностью");
  if (password.length < 6) throw err(400, "Пароль минимум 6 символов");
  if (db.users.some((u) => u.username === username)) throw err(409, "Этот логин уже занят");
  if (db.users.some((u) => u.email === email)) throw err(409, "Этот email уже зарегистрирован");
  if (db.users.some((u) => u.phone === phone)) throw err(409, "Этот номер уже зарегистрирован");
  await issue(`reg:${email}`, email, { name, username, phone, email, hash: await bcrypt.hash(password, 10) });
  res.json({ ok: true });
}));

app.post("/api/auth/register/verify", h(async (req, res) => {
  const email = normEmail(req.body.email);
  const d = check(`reg:${email}`, req.body.code);
  if (db.users.some((u) => u.email === d.email || u.phone === d.phone || (d.username && u.username === d.username)))
    throw err(409, "Аккаунт уже существует");
  const user = {
    id: uid(), name: d.name, username: d.username, phone: d.phone, email: d.email, hash: d.hash, role: roleOf(d.email),
    addresses: [], prefs: { orders: true, promo: true, news: true }, createdAt: new Date().toISOString(),
  };
  db.users.push(user); save();
  notify(user.id, "news", "Добро пожаловать в Akbar Osh!", "Спасибо, что вы с нами. Здесь будут скидки и новинки меню.");
  tg(`👤 Новый пользователь\n${user.name}\n📞 +${user.phone}\n✉️ ${user.email}`);
  res.json({ token: sign(user), user: pub(user) });
}));

/* ----- вход: пароль, затем код на почту ----- */
app.post("/api/auth/login", h(async (req, res) => {
  const login = String(req.body.login || "").trim();
  // можно войти по email, по логину (username) или по номеру телефона; код придёт на email аккаунта
  const user = login.includes("@")
    ? db.users.find((u) => u.email === normEmail(login))
    : db.users.find((u) => u.username && u.username === normUser(login)) ||
      (digits(login).length >= 9 ? db.users.find((u) => u.phone === digits(login)) : null);
  if (!user || !(await bcrypt.compare(String(req.body.password || ""), user.hash)))
    throw err(401, "Неверный логин или пароль");
  if (user.blocked) throw err(403, "Аккаунт заблокирован");
  await issue(`login:${user.email}`, user.email);
  res.json({ email: user.email });
}));

app.post("/api/auth/login/verify", h(async (req, res) => {
  const email = normEmail(req.body.email);
  check(`login:${email}`, req.body.code);
  const user = db.users.find((u) => u.email === email);
  if (!user) throw err(404, "Пользователь не найден");
  if (user.blocked) throw err(403, "Аккаунт заблокирован");
  if (roleOf(user.email) === "admin") user.role = "admin";
  save();
  res.json({ token: sign(user), user: pub(user) });
}));

/* ----- забыли пароль ----- */
app.post("/api/auth/forgot", h(async (req, res) => {
  const email = normEmail(req.body.email);
  if (db.users.some((u) => u.email === email)) await issue(`reset:${email}`, email);
  res.json({ ok: true }); // не раскрываем, есть ли такой email
}));

app.post("/api/auth/reset", h(async (req, res) => {
  const email = normEmail(req.body.email);
  const password = String(req.body.password || "");
  if (password.length < 6) throw err(400, "Пароль минимум 6 символов");
  check(`reset:${email}`, req.body.code);
  const user = db.users.find((u) => u.email === email);
  if (!user) throw err(404, "Пользователь не найден");
  user.hash = await bcrypt.hash(password, 10); save();
  res.json({ ok: true });
}));

/* ----- профиль ----- */
app.get("/api/me", auth, (req, res) => res.json(pub(req.user)));

app.post("/api/me/password", auth, h(async (req, res) => {
  const { oldPassword = "", newPassword = "" } = req.body;
  if (!(await bcrypt.compare(oldPassword, req.user.hash))) throw err(400, "Текущий пароль неверный");
  if (newPassword.length < 6) throw err(400, "Новый пароль минимум 6 символов");
  req.user.hash = await bcrypt.hash(newPassword, 10); save();
  res.json({ ok: true });
}));

app.post("/api/me/phone", auth, h(async (req, res) => {
  const phone = digits(req.body.phone);
  if (!okPhone(phone)) throw err(400, "Введите номер телефона полностью");
  if (!(await bcrypt.compare(String(req.body.password || ""), req.user.hash))) throw err(400, "Пароль неверный");
  if (db.users.some((u) => u.phone === phone && u.id !== req.user.id)) throw err(409, "Этот номер уже занят");
  await issue(`phone:${req.user.id}`, req.user.email, { phone });
  res.json({ ok: true });
}));

app.post("/api/me/phone/verify", auth, h(async (req, res) => {
  const d = check(`phone:${req.user.id}`, req.body.code);
  req.user.phone = d.phone; save();
  res.json({ user: pub(req.user) });
}));

app.get("/api/my/orders", auth, (req, res) =>
  res.json(db.orders.filter((o) => o.userId === req.user.id).reverse()));

app.get("/api/me/promos", auth, (req, res) =>
  res.json(db.promos.filter((p) => promoOk(p, req.user.id))
    .map((p) => ({ code: p.code, percent: p.percent, expires: p.expires, personal: !!p.userId }))));

app.post("/api/promo/check", auth, h(async (req, res) => {
  const p = findPromo(req.body.code, req.user.id);
  if (!p) throw err(404, "Промокод не найден или недействителен");
  const total = Math.max(0, Number(req.body.total) || 0);
  res.json({ code: p.code, percent: p.percent, discount: Math.round((total * p.percent) / 100) });
}));

app.post("/api/me/addresses", auth, h(async (req, res) => {
  const label = String(req.body.label || "").trim().slice(0, 30) || "Адрес";
  const address = String(req.body.address || "").trim().slice(0, 200);
  if (address.length < 5) throw err(400, "Укажите адрес полностью");
  req.user.addresses = req.user.addresses || [];
  if (req.user.addresses.length >= 10) throw err(400, "Максимум 10 адресов");
  req.user.addresses.push({ id: uid(), label, address });
  save();
  res.json(pub(req.user));
}));

app.delete("/api/me/addresses/:id", auth, (req, res) => {
  req.user.addresses = (req.user.addresses || []).filter((a) => a.id !== req.params.id);
  save();
  res.json(pub(req.user));
});

app.post("/api/me/prefs", auth, (req, res) => {
  const { orders, promo, news } = req.body;
  req.user.prefs = { orders: orders !== false, promo: promo !== false, news: news !== false };
  save();
  res.json(pub(req.user));
});

app.delete("/api/me", auth, h(async (req, res) => {
  if (req.user.role === "admin") throw err(400, "Аккаунт администратора нельзя удалить");
  if (!(await bcrypt.compare(String(req.body.password || ""), req.user.hash))) throw err(400, "Пароль неверный");
  const u = req.user;
  db.users = db.users.filter((x) => x.id !== u.id);
  db.notifications = db.notifications.filter((n) => n.userId !== u.id);
  db.promos = db.promos.filter((p) => p.userId !== u.id);
  save();
  tg(`🗑 Пользователь удалил аккаунт\n${u.name}\n✉️ ${u.email}`);
  res.json({ ok: true });
}));

/* ----- уведомления ----- */
app.get("/api/notifications", auth, (req, res) => {
  const items = visibleFor(req.user).slice(-30).reverse();
  const readAt = req.user.readAt || req.user.createdAt || "1970-01-01";
  res.json({ items, readAt, unread: items.filter((n) => n.createdAt > readAt).length });
});
app.post("/api/notifications/read", auth, (req, res) => {
  req.user.readAt = new Date().toISOString(); save();
  res.json({ ok: true });
});

/* ----- столики и бронь ----- */
const mins = (t) => { const [a, b] = String(t).split(":").map(Number); return a * 60 + b; };
const active = (b) => b.status === "paid" || (b.status === "hold" && b.holdUntil > Date.now());
const busyAt = (date, time) =>
  db.bookings.filter((b) => active(b) && b.date === date && Math.abs(mins(b.time) - mins(time)) < 120).map((b) => b.table);
const bView = (b) => ({
  ...b,
  status: b.status === "hold" ? (b.holdUntil < Date.now() ? "expired" : b.claimed ? "claimed" : "hold") : b.status,
});

app.get("/api/tables", (req, res) => {
  const { date, time } = req.query;
  res.json({ busy: date && time ? busyAt(date, time) : [] });
});

app.post("/api/bookings", auth, h(async (req, res) => {
  const { table, date, time, guests } = req.body;
  if (!Number.isInteger(table) || table < 1 || table > 12) throw err(400, "Неверный стол");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "") || date < tashkent()) throw err(400, "Неверная дата");
  if (!/^\d{2}:\d{2}$/.test(time || "")) throw err(400, "Неверное время");
  if (busyAt(date, time).includes(table)) throw err(409, "Этот стол уже занят на выбранное время");
  const b = {
    id: uid(), userId: req.user.id, name: req.user.name, phone: req.user.phone,
    table, date, time, guests: Number(guests) || 2,
    status: "hold", claimed: false, holdUntil: Date.now() + 15 * 60_000,
    deposit: Number(DEPOSIT), createdAt: new Date().toISOString(),
  };
  db.bookings.push(b); save();
  tg(`🍽 Бронь стола №${b.table} (ждёт предоплату ${b.deposit} сум)\n👤 ${b.name}\n📞 +${b.phone}\n📅 ${b.date} в ${b.time}\n👥 Мест: ${b.guests}`);
  res.json(bView(b));
}));

app.post("/api/bookings/:id/paid", auth, h(async (req, res) => {
  const b = db.bookings.find((x) => x.id === req.params.id && x.userId === req.user.id);
  if (!b) throw err(404, "Бронь не найдена");
  if (b.status !== "hold" || b.holdUntil < Date.now()) throw err(410, "Время удержания стола вышло");
  b.claimed = true; save();
  tg(`💳 Клиент сообщил об оплате брони\nСтол №${b.table}, ${b.date} в ${b.time}\n👤 ${b.name} +${b.phone}\nПроверьте перевод ${b.deposit} сум и подтвердите в админке.`);
  res.json({ ok: true });
}));

/* ----- заказы ----- */
const TYPES = { delivery: "Доставка", pickup: "Самовывоз", dine: "В зале" };
const PAY = { cash: "Наличные", card: "Карта (перевод)" };

app.post("/api/orders", auth, h(async (req, res) => {
  const { items, type, address = "", payment, comment = "", promo = "" } = req.body;
  if (!Array.isArray(items) || !items.length) throw err(400, "Корзина пуста");
  if (!TYPES[type] || !PAY[payment]) throw err(400, "Неверные параметры заказа");
  if (type === "delivery" && String(address).trim().length < 5) throw err(400, "Укажите адрес доставки");
  const clean = items.map((i) => ({
    id: String(i.id), name: String(i.name).slice(0, 80),
    price: Math.max(0, Number(i.price) || 0), qty: Math.min(99, Math.max(1, Number(i.qty) || 1)),
  }));
  const sum = clean.reduce((s, i) => s + i.price * i.qty, 0);

  let discount = 0;
  let promoCode = "";
  if (String(promo).trim()) {
    const p = findPromo(promo, req.user.id);
    if (!p) throw err(400, "Промокод недействителен");
    discount = Math.round((sum * p.percent) / 100);
    promoCode = p.code;
    p.used = [...(p.used || []), req.user.id];
  }
  const total = sum - discount;

  const o = {
    id: uid(), userId: req.user.id, name: req.user.name, phone: req.user.phone,
    items: clean, sum, discount, promo: promoCode, total, type, address: String(address).trim(), payment,
    comment: String(comment).slice(0, 300), status: "new", createdAt: new Date().toISOString(),
  };
  db.orders.push(o);
  notify(req.user.id, "order", "Заказ принят", `Ваш заказ на ${total} сум принят. Мы скоро свяжемся с вами.`);

  const lines = clean.map((i) => `• ${i.name} × ${i.qty} = ${i.price * i.qty}`).join("\n");
  tg(`🛒 Новый заказ\n\n${lines}\n\n${discount ? `🏷 Промокод ${promoCode}: −${discount}\n` : ""}Итого: ${total} сум\n${TYPES[type]}${o.address ? ": " + o.address : ""}\n💳 ${PAY[payment]}\n👤 ${o.name} +${o.phone}${o.comment ? "\n💬 " + o.comment : ""}`);
  res.json({ id: o.id, total });
}));

/* ----- админка ----- */
app.get("/api/admin/stats", auth, admin, (_req, res) => {
  const valid = db.orders.filter((o) => o.status !== "cancelled");
  const chart = [...Array(7)].map((_, i) => {
    const date = tashkent(Date.now() - (6 - i) * 86400e3);
    const day = valid.filter((o) => tashkent(o.createdAt) === date);
    return { date, orders: day.length, revenue: day.reduce((s, o) => s + o.total, 0) };
  });
  res.json({
    totals: {
      orders: db.orders.length,
      bookings: db.bookings.length,
      users: db.users.length,
      revenue: valid.reduce((s, o) => s + o.total, 0),
    },
    chart,
    latest: [...db.orders].reverse().slice(0, 6),
  });
});

app.get("/api/admin/orders", auth, admin, (_req, res) => res.json([...db.orders].reverse()));
app.patch("/api/admin/orders/:id", auth, admin, h(async (req, res) => {
  const o = db.orders.find((x) => x.id === req.params.id);
  if (!o) throw err(404, "Заказ не найден");
  if (!ORDER_RU[req.body.status]) throw err(400, "Неверный статус");
  o.status = req.body.status; save();
  notify(o.userId, "order", "Статус заказа", `Ваш заказ: ${ORDER_RU[o.status]}`);
  res.json(o);
}));

app.get("/api/admin/bookings", auth, admin, (_req, res) => res.json([...db.bookings].reverse().map(bView)));
app.patch("/api/admin/bookings/:id", auth, admin, h(async (req, res) => {
  const b = db.bookings.find((x) => x.id === req.params.id);
  if (!b) throw err(404, "Бронь не найдена");
  if (!["paid", "cancelled"].includes(req.body.status)) throw err(400, "Неверный статус");
  b.status = req.body.status; save();
  tg(`${b.status === "paid" ? "✅ Бронь подтверждена" : "❌ Бронь отменена"}: стол №${b.table}, ${b.date} в ${b.time}, ${b.name}`);
  notify(b.userId, "order", b.status === "paid" ? "Бронь подтверждена" : "Бронь отменена",
    `Стол №${b.table}, ${b.date} в ${b.time}`);
  res.json(bView(b));
}));

app.get("/api/admin/users", auth, admin, (_req, res) =>
  res.json([...db.users].reverse().map((u) => ({ ...pub(u), blocked: !!u.blocked, createdAt: u.createdAt }))));

app.get("/api/admin/users/:id", auth, admin, h(async (req, res) => {
  const u = db.users.find((x) => x.id === req.params.id);
  if (!u) throw err(404, "Пользователь не найден");
  const orders = db.orders.filter((o) => o.userId === u.id);
  res.json({
    user: { ...pub(u), blocked: !!u.blocked, createdAt: u.createdAt },
    stats: {
      orders: orders.length,
      spent: orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0),
      bookings: db.bookings.filter((b) => b.userId === u.id).length,
    },
    orders: orders.slice(-5).reverse(),
    promos: db.promos.filter((p) => p.userId === u.id),
  });
}));

app.patch("/api/admin/users/:id", auth, admin, h(async (req, res) => {
  const u = db.users.find((x) => x.id === req.params.id);
  if (!u) throw err(404, "Пользователь не найден");
  if (u.id === req.user.id) throw err(400, "Нельзя менять самого себя");
  if (typeof req.body.blocked === "boolean") u.blocked = req.body.blocked;
  if (["user", "admin"].includes(req.body.role)) u.role = req.body.role;
  save();
  res.json({ ok: true });
}));

app.get("/api/admin/promos", auth, admin, (_req, res) =>
  res.json([...db.promos].reverse().map((p) => ({
    ...p, userName: p.userId ? db.users.find((u) => u.id === p.userId)?.name || "—" : null,
  }))));

app.post("/api/admin/promos", auth, admin, h(async (req, res) => {
  const percent = Number(req.body.percent);
  if (!(percent >= 1 && percent <= 90)) throw err(400, "Скидка от 1 до 90%");
  const typed = String(req.body.code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const code = typed || "AKBAR" + Math.random().toString(36).slice(2, 6).toUpperCase();
  if (db.promos.some((p) => p.code === code)) throw err(409, "Такой код уже есть");
  const userId = req.body.userId || null;
  if (userId && !db.users.some((u) => u.id === userId)) throw err(404, "Пользователь не найден");
  const days = Number(req.body.days);
  const p = {
    id: uid(), code, percent, userId, active: true, used: [],
    maxUses: Number(req.body.maxUses) || null,
    expires: days > 0 ? new Date(Date.now() + days * 86400e3).toISOString() : null,
    createdAt: new Date().toISOString(),
  };
  db.promos.push(p);
  notify(userId, "promo", `Промокод ${code}`,
    `Скидка ${percent}% на заказ.${p.expires ? " Действует до " + p.expires.slice(0, 10) + "." : ""} Введите код при оформлении.`);
  res.json(p);
}));

app.delete("/api/admin/promos/:id", auth, admin, (req, res) => {
  db.promos = db.promos.filter((p) => p.id !== req.params.id);
  save();
  res.json({ ok: true });
});

app.post("/api/admin/notify", auth, admin, h(async (req, res) => {
  const title = String(req.body.title || "").trim().slice(0, 80);
  const text = String(req.body.text || "").trim().slice(0, 300);
  if (!title) throw err(400, "Введите заголовок");
  notify(req.body.userId || null, req.body.type === "promo" ? "promo" : "news", title, text);
  res.json({ ok: true });
}));

app.use((e, _req, res, _next) => res.status(e.status || 500).json({ message: e.message || "Ошибка сервера" }));

export default app;
