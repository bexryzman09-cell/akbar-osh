import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarCheck, Search, ShoppingBag, Trash2, Users, Wallet, X } from "lucide-react";
import Loading from "../../components/Loading";
import { api } from "../../lib/api";

const fmt = (n) => Number(n || 0).toLocaleString("ru-RU").replace(/,/g, " ");
const dt = (s) =>
  new Date(s).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const day = (s) => new Date(s).toLocaleDateString("ru-RU");

const ORDER_ST = {
  new: ["Новый", "bg-amber-500/20 text-amber-300"],
  delivering: ["Доставляется", "bg-sky-500/20 text-sky-300"],
  done: ["Выполнен", "bg-emerald-500/20 text-emerald-300"],
  cancelled: ["Отменён", "bg-red-500/20 text-red-300"],
};
const BOOK_ST = {
  hold: ["Ждёт оплату", "bg-amber-500/20 text-amber-300"],
  claimed: ["Клиент оплатил — проверьте", "bg-sky-500/20 text-sky-300"],
  paid: ["Подтверждена", "bg-emerald-500/20 text-emerald-300"],
  cancelled: ["Отменена", "bg-red-500/20 text-red-300"],
  expired: ["Время вышло", "bg-white/10 text-[#b9afa0]"],
};
const TYPES = { delivery: "Доставка", pickup: "Самовывоз", dine: "В зале" };
const PAY = { cash: "Наличные", card: "Карта" };

const inp = "w-full rounded-lg border border-white/10 bg-[#0a0809] px-3 py-2 text-sm text-[#fbf3e4] outline-none focus:border-[#d4a548]";
const btnGold = "rounded-lg bg-[#d4a548] px-4 py-2 text-sm font-bold text-[#1a1305] transition hover:brightness-110 disabled:opacity-60";
const btnGhost = "rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold transition hover:bg-white/5";

const Pill = ({ map, k }) => (
  <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${map[k]?.[1] || ""}`}>{map[k]?.[0] || k}</span>
);
const Card = ({ title, children, className = "" }) => (
  <div className={`rounded-2xl border border-white/10 bg-[#171213] p-4 md:p-5 ${className}`}>
    {title && <h3 className="mb-4 text-sm font-bold">{title}</h3>}
    {children}
  </div>
);
const Th = ({ children }) => <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-[#b9afa0]">{children}</th>;
const Td = ({ children, className = "" }) => <td className={`px-3 py-3 text-sm ${className}`}>{children}</td>;
const Wrap = ({ children }) => (
  <div className="overflow-x-auto"><table className="w-full border-collapse">{children}</table></div>
);
const Field = ({ label, children }) => (
  <label className="block"><span className="mb-1 block text-xs text-[#b9afa0]">{label}</span>{children}</label>
);

// загрузка + автообновление раз в 15 секунд
function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(
    () => api(path).then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message)),
    [path]
  );
  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, [load]);
  return { data, error, reload: load };
}

const State = ({ data, error }) =>
  error ? <p className="text-red-400">{error}</p> : !data ? <Loading /> : null;

function LineChart({ points }) {
  const W = 600, H = 190, P = 28;
  const max = Math.max(1, ...points.map((p) => p.value));
  const xy = points.map((p, i) => [
    P + (i * (W - 2 * P)) / Math.max(1, points.length - 1),
    H - P - (p.value / max) * (H - 2 * P),
  ]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="График заказов">
      <polyline points={xy.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#d10d20" strokeWidth="3" strokeLinejoin="round" />
      {xy.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill="#d10d20" />
          <text x={x} y={y - 10} textAnchor="middle" fontSize="11" fill="#fbf3e4">{points[i].value}</text>
          <text x={x} y={H - 6} textAnchor="middle" fontSize="11" fill="#b9afa0">{points[i].label}</text>
        </g>
      ))}
    </svg>
  );
}

/* ================= Главная ================= */
export function AdminDashboard() {
  const { data, error } = useApi("/admin/stats");
  if (!data || error) return <State data={data} error={error} />;

  const stats = [
    { label: "Всего заказов", value: fmt(data.totals.orders), icon: ShoppingBag, bg: "from-[#7a0d18] to-[#3a0a10]" },
    { label: "Бронирований", value: fmt(data.totals.bookings), icon: CalendarCheck, bg: "from-[#7a5a16] to-[#3a2a0a]" },
    { label: "Пользователей", value: fmt(data.totals.users), icon: Users, bg: "from-[#3b2a78] to-[#1c1438]" },
    { label: "Выручка, сум", value: fmt(data.totals.revenue), icon: Wallet, bg: "from-[#12603a] to-[#0a2f1d]" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`flex items-center justify-between rounded-2xl bg-gradient-to-br p-5 ${s.bg}`}>
            <div>
              <div className="text-xs text-white/70">{s.label}</div>
              <div className="mt-1 text-2xl font-bold">{s.value}</div>
            </div>
            <s.icon size={26} className="text-white/60" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card title="Заказы за 7 дней" className="xl:col-span-3">
          <LineChart points={data.chart.map((c) => ({ label: c.date.slice(5), value: c.orders }))} />
        </Card>
        <Card title="Выручка за 7 дней, сум" className="xl:col-span-2">
          <div className="space-y-2">
            {data.chart.map((c) => (
              <div key={c.date} className="flex justify-between text-sm">
                <span className="text-[#b9afa0]">{c.date.slice(5)}</span>
                <b>{fmt(c.revenue)}</b>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Последние заказы">
        <Wrap>
          <thead><tr><Th>Клиент</Th><Th>Блюда</Th><Th>Сумма</Th><Th>Статус</Th><Th>Время</Th></tr></thead>
          <tbody>
            {data.latest.map((o) => (
              <tr key={o.id} className="border-t border-white/5">
                <Td>{o.name}</Td>
                <Td className="max-w-xs truncate text-[#b9afa0]">{o.items.map((i) => `${i.name}×${i.qty}`).join(", ")}</Td>
                <Td>{fmt(o.total)}</Td>
                <Td><Pill map={ORDER_ST} k={o.status} /></Td>
                <Td className="whitespace-nowrap text-[#b9afa0]">{dt(o.createdAt)}</Td>
              </tr>
            ))}
            {!data.latest.length && <tr><Td>Заказов пока нет</Td></tr>}
          </tbody>
        </Wrap>
      </Card>
    </div>
  );
}

/* ================= Заказы ================= */
export function AdminOrders() {
  const { data, error, reload } = useApi("/admin/orders");
  if (!data || error) return <State data={data} error={error} />;

  const setStatus = async (id, status) => {
    try { await api(`/admin/orders/${id}`, { method: "PATCH", body: { status } }); reload(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <Card title="Заказы">
      <Wrap>
        <thead><tr><Th>Время</Th><Th>Клиент</Th><Th>Блюда</Th><Th>Сумма</Th><Th>Получение</Th><Th>Оплата</Th><Th>Статус</Th></tr></thead>
        <tbody>
          {data.map((o) => (
            <tr key={o.id} className="border-t border-white/5 align-top">
              <Td className="whitespace-nowrap text-[#b9afa0]">{dt(o.createdAt)}</Td>
              <Td>{o.name}<div className="text-xs text-[#b9afa0]">+{o.phone}</div></Td>
              <Td className="min-w-48">
                {o.items.map((i) => <div key={i.id}>{i.name} × {i.qty}</div>)}
                {o.comment && <div className="mt-1 text-xs text-[#d4a548]">💬 {o.comment}</div>}
              </Td>
              <Td className="whitespace-nowrap font-bold">
                {fmt(o.total)}
                {o.discount > 0 && <div className="text-xs font-normal text-emerald-300">{o.promo}: −{fmt(o.discount)}</div>}
              </Td>
              <Td>{TYPES[o.type]}{o.address && <div className="text-xs text-[#b9afa0]">{o.address}</div>}</Td>
              <Td>{PAY[o.payment]}</Td>
              <Td>
                <select
                  value={o.status}
                  onChange={(e) => setStatus(o.id, e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0a0809] px-2 py-1.5 text-xs"
                  aria-label="Статус заказа"
                >
                  {Object.entries(ORDER_ST).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}
                </select>
              </Td>
            </tr>
          ))}
          {!data.length && <tr><Td>Заказов пока нет</Td></tr>}
        </tbody>
      </Wrap>
    </Card>
  );
}

/* ================= Брони ================= */
export function AdminBookings() {
  const { data, error, reload } = useApi("/admin/bookings");
  if (!data || error) return <State data={data} error={error} />;

  const setStatus = async (id, status) => {
    try { await api(`/admin/bookings/${id}`, { method: "PATCH", body: { status } }); reload(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <Card title="Брони столиков">
      <Wrap>
        <thead><tr><Th>Стол</Th><Th>Дата и время</Th><Th>Клиент</Th><Th>Мест</Th><Th>Предоплата</Th><Th>Статус</Th><Th /></tr></thead>
        <tbody>
          {data.map((b) => (
            <tr key={b.id} className="border-t border-white/5">
              <Td className="font-bold">№{b.table}</Td>
              <Td className="whitespace-nowrap">{b.date} · {b.time}</Td>
              <Td>{b.name}<div className="text-xs text-[#b9afa0]">+{b.phone}</div></Td>
              <Td>{b.guests}</Td>
              <Td>{fmt(b.deposit)}</Td>
              <Td><Pill map={BOOK_ST} k={b.status} /></Td>
              <Td>
                <div className="flex gap-2">
                  {(b.status === "hold" || b.status === "claimed") && (
                    <button onClick={() => setStatus(b.id, "paid")} className="whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold">Подтвердить оплату</button>
                  )}
                  {b.status !== "cancelled" && b.status !== "expired" && (
                    <button onClick={() => setStatus(b.id, "cancelled")} className={btnGhost}>Отменить</button>
                  )}
                </div>
              </Td>
            </tr>
          ))}
          {!data.length && <tr><Td>Броней пока нет</Td></tr>}
        </tbody>
      </Wrap>
    </Card>
  );
}

/* ================= Пользователи ================= */
function UserModal({ id, onClose, onChanged }) {
  const [d, setD] = useState(null);
  const [pct, setPct] = useState(10);
  const [days, setDays] = useState(30);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  const load = useCallback(
    () => api(`/admin/users/${id}`).then(setD).catch((e) => { toast.error(e.message); onClose(); }),
    [id, onClose]
  );
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  const act = async (fn, ok) => {
    try { await fn(); if (ok) toast.success(ok); await load(); onChanged(); }
    catch (e) { toast.error(e.message); }
  };

  const give = () => act(async () => {
    const p = await api("/admin/promos", { method: "POST", body: { percent: Number(pct), days: Number(days), userId: id, maxUses: 1 } });
    toast.success(`Промокод ${p.code} выдан на ${p.percent}%`);
  });
  const send = () => act(async () => {
    if (!title.trim()) throw new Error("Введите заголовок");
    await api("/admin/notify", { method: "POST", body: { userId: id, title, text, type: "news" } });
    setTitle(""); setText("");
  }, "Сообщение отправлено");
  const patch = (body, ok) => act(() => api(`/admin/users/${id}`, { method: "PATCH", body }), ok);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#171213] p-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Пользователь"
      >
        {!d ? <Loading /> : (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-bold">{d.user.name}</h3>
                <div className="break-all text-sm text-[#b9afa0]">{d.user.email} · +{d.user.phone}</div>
                <div className="mt-1 flex gap-2 text-xs">
                  {d.user.role === "admin" && <span className="rounded-full bg-[#d4a548]/20 px-2 py-0.5 text-[#e6c27a]">Админ</span>}
                  {d.user.blocked && <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-red-300">Заблокирован</span>}
                  <span className="text-[#b9afa0]">с {day(d.user.createdAt)}</span>
                </div>
              </div>
              <button onClick={onClose} aria-label="Закрыть" className="rounded-lg p-1 text-[#b9afa0] hover:text-white"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              {[["Заказов", d.stats.orders], ["Потрачено", fmt(d.stats.spent)], ["Броней", d.stats.bookings]].map(([l, v]) => (
                <div key={l} className="rounded-xl bg-white/5 p-3">
                  <div className="text-lg font-bold">{v}</div>
                  <div className="text-xs text-[#b9afa0]">{l}</div>
                </div>
              ))}
            </div>

            {d.user.addresses.length > 0 && (
              <div>
                <div className="mb-1 text-xs text-[#b9afa0]">Адреса</div>
                {d.user.addresses.map((a) => <div key={a.id} className="text-sm">{a.label}: {a.address}</div>)}
              </div>
            )}

            <div>
              <div className="mb-2 text-xs text-[#b9afa0]">Последние заказы</div>
              {d.orders.length === 0 ? <div className="text-sm text-[#b9afa0]">Заказов нет</div> : d.orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-2 border-t border-white/5 py-2 text-sm">
                  <span className="text-[#b9afa0]">{dt(o.createdAt)}</span>
                  <b>{fmt(o.total)}</b>
                  <Pill map={ORDER_ST} k={o.status} />
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-white/10 p-4">
              <div className="mb-3 text-sm font-bold">Выдать скидку</div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Скидка, %"><input className={inp} type="number" min="1" max="90" value={pct} onChange={(e) => setPct(e.target.value)} /></Field>
                <Field label="Действует, дней"><input className={inp} type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} /></Field>
              </div>
              <button className={`${btnGold} mt-3`} onClick={give}>Выдать промокод</button>
              {d.promos.length > 0 && (
                <div className="mt-3 text-xs text-[#b9afa0]">
                  Выданные: {d.promos.map((p) => `${p.code} (${p.percent}%${(p.used || []).length ? ", использован" : ""})`).join(", ")}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-white/10 p-4">
              <div className="mb-3 text-sm font-bold">Написать сообщение</div>
              <div className="space-y-3">
                <Field label="Заголовок"><input className={inp} value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} /></Field>
                <Field label="Текст"><textarea className={inp} rows={2} value={text} maxLength={300} onChange={(e) => setText(e.target.value)} /></Field>
              </div>
              <button className={`${btnGold} mt-3`} onClick={send}>Отправить в колокольчик</button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className={btnGhost} onClick={() => patch({ blocked: !d.user.blocked }, d.user.blocked ? "Разблокирован" : "Заблокирован")}>
                {d.user.blocked ? "Разблокировать" : "Заблокировать"}
              </button>
              <button className={btnGhost} onClick={() => patch({ role: d.user.role === "admin" ? "user" : "admin" }, "Роль изменена")}>
                {d.user.role === "admin" ? "Снять права админа" : "Сделать админом"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminUsers() {
  const { data, error, reload } = useApi("/admin/users");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  const close = useCallback(() => setSel(null), []);

  if (!data || error) return <State data={data} error={error} />;

  const needle = q.toLowerCase().replace(/\s/g, "");
  const list = data.filter((u) => `${u.name}${u.email}+${u.phone}`.toLowerCase().replace(/\s/g, "").includes(needle));

  return (
    <>
      <Card title={`Пользователи (${data.length})`}>
        <label className="mb-4 flex items-center gap-2 rounded-lg border border-white/10 bg-[#0a0809] px-3 py-2">
          <Search size={16} className="text-[#b9afa0]" />
          <input
            className="w-full bg-transparent text-sm outline-none"
            placeholder="Поиск по имени, email или телефону"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Поиск пользователей"
          />
        </label>

        <Wrap>
          <thead><tr><Th>Имя</Th><Th>Email</Th><Th>Телефон</Th><Th>Роль</Th><Th>Регистрация</Th></tr></thead>
          <tbody>
            {list.map((u) => (
              <tr
                key={u.id}
                className="cursor-pointer border-t border-white/5 hover:bg-white/5"
                onClick={() => setSel(u.id)}
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter") setSel(u.id); }}
              >
                <Td>{u.name}{u.blocked && <span className="ml-2 rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-300">блок</span>}</Td>
                <Td>{u.email}</Td>
                <Td className="whitespace-nowrap">+{u.phone}</Td>
                <Td>{u.role === "admin" ? "Админ" : "Клиент"}</Td>
                <Td className="whitespace-nowrap text-[#b9afa0]">{dt(u.createdAt)}</Td>
              </tr>
            ))}
            {!list.length && <tr><Td>Никого не нашли. Проверьте запрос.</Td></tr>}
          </tbody>
        </Wrap>
      </Card>

      {sel && <UserModal id={sel} onClose={close} onChanged={reload} />}
    </>
  );
}

/* ================= Акции: промокоды и рассылка ================= */
export function AdminPromos() {
  const { data, error, reload } = useApi("/admin/promos");
  const [f, setF] = useState({ code: "", percent: 10, days: 30, maxUses: "" });
  const [n, setN] = useState({ title: "", text: "", type: "news" });
  const [busy, setBusy] = useState(false);

  if (!data || error) return <State data={data} error={error} />;

  const create = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    try {
      const p = await api("/admin/promos", {
        method: "POST",
        body: { code: f.code, percent: Number(f.percent), days: Number(f.days), maxUses: Number(f.maxUses) || null },
      });
      toast.success(`Промокод ${p.code} создан`);
      setF({ ...f, code: "" });
      reload();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const broadcast = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    try {
      await api("/admin/notify", { method: "POST", body: n });
      toast.success("Рассылка отправлена всем");
      setN({ ...n, title: "", text: "" });
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const remove = async (id) => {
    try { await api(`/admin/promos/${id}`, { method: "DELETE" }); reload(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Новый промокод для всех">
          <form onSubmit={create} className="space-y-3">
            <Field label="Код (если пусто, создадим сами)">
              <input className={inp} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} placeholder="NEWYEAR" />
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Скидка, %"><input className={inp} type="number" min="1" max="90" value={f.percent} onChange={(e) => setF({ ...f, percent: e.target.value })} /></Field>
              <Field label="Дней"><input className={inp} type="number" min="0" value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} /></Field>
              <Field label="Лимит"><input className={inp} type="number" min="0" value={f.maxUses} onChange={(e) => setF({ ...f, maxUses: e.target.value })} placeholder="∞" /></Field>
            </div>
            <p className="text-xs text-[#b9afa0]">Каждый пользователь может применить код один раз. Все получат уведомление.</p>
            <button className={btnGold} disabled={busy}>Создать промокод</button>
          </form>
        </Card>

        <Card title="Рассылка в колокольчик">
          <form onSubmit={broadcast} className="space-y-3">
            <Field label="Тип">
              <select className={inp} value={n.type} onChange={(e) => setN({ ...n, type: e.target.value })}>
                <option value="news">Новости и новые блюда</option>
                <option value="promo">Скидки</option>
              </select>
            </Field>
            <Field label="Заголовок"><input className={inp} value={n.title} maxLength={80} onChange={(e) => setN({ ...n, title: e.target.value })} placeholder="Новое блюдо: Шаппик палов" /></Field>
            <Field label="Текст"><textarea className={inp} rows={3} value={n.text} maxLength={300} onChange={(e) => setN({ ...n, text: e.target.value })} /></Field>
            <button className={btnGold} disabled={busy}>Отправить всем</button>
          </form>
        </Card>
      </div>

      <Card title="Промокоды">
        <Wrap>
          <thead><tr><Th>Код</Th><Th>Скидка</Th><Th>Кому</Th><Th>Использовано</Th><Th>До</Th><Th /></tr></thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.id} className="border-t border-white/5">
                <Td className="font-bold">{p.code}</Td>
                <Td>{p.percent}%</Td>
                <Td>{p.userName || "Все"}</Td>
                <Td>{(p.used || []).length}{p.maxUses ? ` / ${p.maxUses}` : ""}</Td>
                <Td className="whitespace-nowrap text-[#b9afa0]">{p.expires ? day(p.expires) : "Без срока"}</Td>
                <Td><button onClick={() => remove(p.id)} className="text-[#b9afa0] hover:text-red-400" aria-label="Удалить"><Trash2 size={16} /></button></Td>
              </tr>
            ))}
            {!data.length && <tr><Td>Промокодов пока нет. Создайте первый выше.</Td></tr>}
          </tbody>
        </Wrap>
      </Card>
    </div>
  );
}
