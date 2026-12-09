import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Percent, ShoppingBag, Sparkles } from "lucide-react";
import { api } from "../lib/api";

const ICONS = { order: ShoppingBag, promo: Percent, news: Sparkles };

export default function NotificationBell({ lang }) {
  const [data, setData] = useState({ items: [], unread: 0, readAt: "" });
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  const L = lang === "uz"
    ? { title: "Bildirishnomalar", empty: "Yangi bildirishnomalar yo'q" }
    : { title: "Уведомления", empty: "Новых уведомлений нет" };

  const rtf = new Intl.RelativeTimeFormat(lang === "uz" ? "uz" : "ru", { numeric: "auto" });
  const ago = (s) => {
    const m = Math.round((new Date(s) - Date.now()) / 60000);
    if (Math.abs(m) < 60) return rtf.format(m, "minute");
    const h = Math.round(m / 60);
    if (Math.abs(h) < 24) return rtf.format(h, "hour");
    return rtf.format(Math.round(h / 24), "day");
  };

  const load = useCallback(() => api("/notifications").then(setData).catch(() => {}), []);

  useEffect(() => {
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && data.unread) {
      setData((d) => ({ ...d, unread: 0 }));
      api("/notifications/read", { method: "POST" }).catch(() => {});
    }
  };

  return (
    <div className="ak-bell" ref={box}>
      <button className="ak-icon-btn" onClick={toggle} aria-label={L.title} aria-expanded={open}>
        <Bell size={16} />
        {data.unread > 0 && <span className="ak-cart__badge">{data.unread > 9 ? "9+" : data.unread}</span>}
      </button>

      {open && (
        <div className="ak-bellbox" role="dialog" aria-label={L.title}>
          <h4>{L.title}</h4>
          {data.items.length === 0 && <div className="ak-bell__empty">{L.empty}</div>}
          {data.items.map((n) => {
            const Icon = ICONS[n.type] || Sparkles;
            return (
              <div key={n.id} className={`ak-bellitem ${n.createdAt > data.readAt ? "is-new" : ""}`}>
                <span className="ak-bellitem__ic"><Icon size={16} /></span>
                <div>
                  <b>{n.title}</b>
                  {n.text && <p>{n.text}</p>}
                  <small>{ago(n.createdAt)}</small>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
