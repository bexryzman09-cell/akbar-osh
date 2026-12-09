import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { CalendarCheck, CheckCircle2, Clock, LoaderCircle, ShoppingBag, Utensils, X } from "lucide-react";
import CardBox from "../components/CardBox";
import TableMap, { SEATS, TableDraw } from "../components/TableMap";
import Confetti from "../components/Confetti";
import { TABLES } from "../db/home";
import { UI } from "../db/ui";
import { api } from "../lib/api";

const SLOTS = Array.from({ length: 25 }, (_, i) => {
  const m = 10 * 60 + i * 30;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${m % 60 === 0 ? "00" : "30"}`;
});
const today = () => new Date().toLocaleDateString("sv-SE");
const fmt = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ");
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function BookingPage() {
  const { lang = "ru", t = (k) => k } = useOutletContext() || {};
  const u = UI[lang].tables;

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [table, setTable] = useState(null);
  const [busy, setBusy] = useState([]);
  const [ver, setVer] = useState(0);
  const [cfg, setCfg] = useState(null);
  const [booking, setBooking] = useState(null);
  const [left, setLeft] = useState(0);
  const [total, setTotal] = useState(1);
  const [claimed, setClaimed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api("/config").then(setCfg).catch(() => {}); }, []);

  useEffect(() => {
    if (!date || !time) { setBusy([]); return; }
    let off = false;
    api(`/tables?date=${date}&time=${time}`)
      .then((d) => {
        if (off) return;
        setBusy(d.busy);
        setTable((cur) => (d.busy.includes(cur) ? null : cur));
      })
      .catch(() => {});
    return () => { off = true; };
  }, [date, time, ver]);

  useEffect(() => {
    if (!booking) return;
    const calc = () => Math.max(0, Math.round((booking.holdUntil - Date.now()) / 1000));
    setTotal(Math.max(1, calc()));
    const tick = () => setLeft(calc());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [booking]);

  const book = async () => {
    if (!date || !time) return toast.error(u.pick_dt);
    if (!table) return toast.error(u.pick_table);
    setLoading(true);
    try {
      const b = await api("/bookings", { method: "POST", body: { table, date, time, guests: SEATS[table - 1] } });
      setBooking(b);
      setClaimed(false);
    } catch (e) {
      toast.error(e.message);
      setVer((v) => v + 1);
    } finally {
      setLoading(false);
    }
  };

  const paid = async () => {
    try {
      await api(`/bookings/${booking.id}/paid`, { method: "POST" });
      setClaimed(true);
      toast.success(u.paid_ok);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const close = () => {
    setBooking(null);
    setTable(null);
    setVer((v) => v + 1);
  };

  return (
    <section className="ak-section ak-section--tight2 ak-pagein">
      <div className="ak-container">
        <div className="ak-title ak-fx-in" style={{ "--i": 0 }}>
          <h1>{u.title}</h1>
          <p>{u.sub}</p>
        </div>

        <div className="ak-datebar ak-fx-in" style={{ "--i": 1 }}>
          <label className="ak-field">
            <span>{u.date}</span>
            <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="ak-field">
            <span>{u.time}</span>
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              <option value="">--:--</option>
              {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        </div>
        <p className="ak-muted small ak-center ak-fx-in" style={{ "--i": 2 }}>{u.hint}</p>

        <div className="ak-hall">
          <TableMap
            total={TABLES.total}
            busy={busy}
            selected={table}
            onSelect={setTable}
            locked={!date || !time}
          />

          <aside className="ak-info ak-fx-in" style={{ "--i": 3 }}>
            <div className="ak-info__top">
              <div className="ak-info__pv" key={table || 0}>
                {table
                  ? <TableDraw n={table} seats={SEATS[table - 1]} state="sel" />
                  : <span className="ak-info__empty"><Utensils size={28} /></span>}
              </div>
              <div>
                <h3>{table ? `${u.table} №${table}` : u.table}</h3>
                {table && <p className="ak-muted small">{u.seats}: {SEATS[table - 1]}</p>}
                <ul>
                  {[u.f1, u.f2, u.f3].map((f) => <li key={f}><CheckCircle2 size={13} /> {f}</li>)}
                </ul>
              </div>
            </div>

            <button className="ak-btn ak-btn--red ak-btn--block" onClick={book} disabled={loading}>
              {loading ? <LoaderCircle size={16} className="ak-spin" /> : <><CalendarCheck size={16} /> {u.book}</>}
            </button>

            <h4>{u.what}</h4>
            <div className="ak-acts ak-acts--2">
              <Link to="/menu"><Utensils size={18} /> {u.a1}</Link>
              <Link to="/menu"><ShoppingBag size={18} /> {u.a2}</Link>
            </div>
          </aside>
        </div>
      </div>

      {booking && (
        <div className="ak-modal" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="ak-modal__box">
            <button className="ak-modal__x" onClick={close} aria-label="Close"><X size={18} /></button>
            <h3>{u.pay_t} · {u.table} №{booking.table}</h3>
            <p className="ak-muted small">{booking.date} · {booking.time}</p>

            {claimed ? (
              <div className="ak-done" style={{ margin: 0 }}>
                <Confetti />
                <CheckCircle2 size={44} />
                <p>{u.paid_ok}</p>
                <button className="ak-btn ak-btn--gold" onClick={close}>{u.close}</button>
              </div>
            ) : left === 0 ? (
              <>
                <p className="ak-muted">{u.expired}</p>
                <button className="ak-btn ak-btn--gold" onClick={close}>{u.close}</button>
              </>
            ) : (
              <>
                <div className={`ak-timer ${left < 60 ? "is-low" : ""}`}><Clock size={16} /> {u.hold}: <b>{mmss(left)}</b></div>
                <div className="ak-hold"><i style={{ width: `${(left / total) * 100}%` }} /></div>
                <div className="ak-sumrow"><span>{u.deposit}</span><b>{fmt(booking.deposit)} {t("currency")}</b></div>
                <CardBox cfg={cfg} label={u.card} empty="—" />
                <p className="ak-muted small">{u.pay_help}</p>
                <button className="ak-btn ak-btn--red ak-btn--block" onClick={paid}>{u.paid_btn}</button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
