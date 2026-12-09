const TOKEN = import.meta.env.VITE_TG_TOKEN;
const CHAT = import.meta.env.VITE_TG_CHAT;

async function sendToTelegram(text) {
  // демо-режим, пока нет ключей в .env
  if (!TOKEN || !CHAT) {
    await new Promise((r) => setTimeout(r, 800));
    return true;
  }

  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT, text }),
  });
  if (!res.ok) throw new Error("tg");
  return true;
}

export function sendBooking(d) {
  const text =
    `🍽 Новая бронь\n\n` +
    `👤 ${d.name}\n📞 ${d.phone}\n` +
    `📅 ${d.date} в ${d.time}\n` +
    `👥 Гостей: ${d.guests}\n🪑 Стол №${d.table}` +
    (d.comment ? `\n💬 ${d.comment}` : "");
  return sendToTelegram(text);
}

export function sendOrder(items, total) {
  const lines = items.map((i) => `• ${i.name} × ${i.qty} = ${i.price * i.qty}`).join("\n");
  return sendToTelegram(`🛒 Новый заказ\n\n${lines}\n\nИтого: ${total} сум`);
}