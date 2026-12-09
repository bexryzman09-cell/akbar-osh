import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { Bell, Copy, History, LoaderCircle, LogOut, MapPin, Percent, Plus, Trash2, User } from "lucide-react";
import Loading from "../components/Loading";
import { MENU } from "../db/menu";
import { PROFILE } from "../db/profile";
import { api, session } from "../lib/api";
import { formatPhone } from "../utils/phone";

const fmt = (n) => Number(n).toLocaleString("ru-RU").replace(/,/g, " ");
const TABS = [["data", User], ["orders", History], ["promos", Percent], ["addr", MapPin], ["notif", Bell]];

const fmtDate = (s, lang) =>
  new Date(s).toLocaleString(lang === "uz" ? "uz-UZ" : "ru-RU", {
    day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit",
  });

/* ---------- Мои данные ---------- */
function DataTab({ p, me, setMe }) {
  const [busy, setBusy] = useState(false);
  const [oldP, setOldP] = useState("");
  const [newP, setNewP] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [cur, setCur] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState(0);

  const run = async (fn) => {
    setBusy(true);
    try { await fn(); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const changePass = (ev) => {
    ev.preventDefault();
    if (newP.length < 6) return toast.error(p.e_pass);
    run(async () => {
      await api("/me/password", { method: "POST", body: { oldPassword: oldP, newPassword: newP } });
      toast.success(p.pass_ok);
      setOldP(""); setNewP("");
    });
  };

  const sendCode = (ev) => {
    ev.preventDefault();
    if (phone.replace(/\D/g, "").length < 12) return toast.error(p.e_phone);
    run(async () => {
      await api("/me/phone", { method: "POST", body: { phone, password: cur } });
      setStep(1);
    });
  };

  const confirmPhone = (ev) => {
    ev.preventDefault();
    run(async () => {
      const d = await api("/me/phone/verify", { method: "POST", body: { code } });
      setMe(d.user);
      setStep(0); setCode(""); setCur(""); setPhone("+998 ");
      toast.success(p.phone_ok);
    });
  };

  const submitBtn = (label) => (
    <button type="submit" className="ak-btn ak-btn--gold" disabled={busy}>
      {busy ? <LoaderCircle size={16} className="ak-spin" /> : label}
    </button>
  );

  return (
    <div className="ak-stack">
      <div className="ak-book__form">
        <div className="ak-sumrow"><span className="ak-muted">{p.name}</span><b>{me.name}</b></div>
        <div className="ak-sumrow"><span className="ak-muted">{p.email}</span><b className="ak-break">{me.email}</b></div>
        <div className="ak-sumrow"><span className="ak-muted">{p.phone}</span><b>+{me.phone}</b></div>
      </div>

      <form className="ak-book__form" onSubmit={changePass}>
        <h3>{p.pass_t}</h3>
        <label className="ak-field"><span>{p.old}</span><input type="password" value={oldP} onChange={(e) => setOldP(e.target.value)} autoComplete="current-password" /></label>
        <label className="ak-field"><span>{p.new}</span><input type="password" value={newP} onChange={(e) => setNewP(e.target.value)} autoComplete="new-password" /></label>
        {submitBtn(p.save)}
      </form>

      <form className="ak-book__form" onSubmit={step ? confirmPhone : sendCode}>
        <h3>{p.phone_t}</h3>
        {step === 0 ? (
          <>
            <label className="ak-field"><span>{p.new_phone}</span><input value={phone} inputMode="tel" onChange={(e) => setPhone(formatPhone(e.target.value))} /></label>
            <label className="ak-field"><span>{p.cur_pass}</span><input type="password" value={cur} onChange={(e) => setCur(e.target.value)} /></label>
            {submitBtn(p.send_code)}
          </>
        ) : (
          <>
            <p className="ak-muted small">{p.spam}</p>
            <label className="ak-field"><span>{p.code}</span><input value={code} inputMode="numeric" onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} /></label>
            {submitBtn(p.confirm)}
          </>
        )}
      </form>
    </div>
  );
}

/* ---------- История заказов ---------- */
function OrdersTab({ p, lang, t, cart, navigate }) {
  const [list, setList] = useState(null);

  useEffect(() => {
    api("/my/orders").then(setList).catch((e) => { toast.error(e.message); setList([]); });
  }, []);

  if (!list) return <Loading />;

  if (!list.length) {
    return (
      <div className="ak-done">
        <p className="ak-muted">{p.o_empty}</p>
        <button className="ak-btn ak-btn--gold" onClick={() => navigate("/menu")}>{p.o_go}</button>
      </div>
    );
  }

  const repeat = (o) => {
    o.items.forEach((i) => {
      const m = MENU.find((x) => x.id === i.id);
      cart.addToCart(m || { id: i.id, name: i.name, price: i.price }, i.qty);
    });
    navigate("/cart");
  };

  return (
    <div className="ak-stack">
      {list.map((o) => (
        <article key={o.id} className="ak-ocard">
          <header>
            <div>
              <b>{fmtDate(o.createdAt, lang)}</b>
              <small className="ak-muted">{p.tp[o.type]}{o.address ? ` · ${o.address}` : ""}</small>
            </div>
            <span className={`ak-st ak-st--${o.status}`}>{p.st[o.status]}</span>
          </header>

          <ul>
            {o.items.map((i) => (
              <li key={i.id}><span>{i.name} × {i.qty}</span><span>{fmt(i.price * i.qty)}</span></li>
            ))}
          </ul>

          <footer>
            <div>
              {o.discount > 0 && (
                <small className="ak-ok">{p.o_promo} {o.promo}: −{fmt(o.discount)}</small>
              )}
              <div className="ak-ototal"><span className="ak-muted">{p.o_total}</span> <b>{fmt(o.total)} {t("currency")}</b></div>
            </div>
            <button className="ak-btn ak-btn--ghost ak-btn--sm" onClick={() => repeat(o)}>{p.o_repeat}</button>
          </footer>
        </article>
      ))}
    </div>
  );
}

/* ---------- Промокоды ---------- */
function PromosTab({ p, lang }) {
  const [list, setList] = useState(null);

  useEffect(() => {
    api("/me/promos").then(setList).catch((e) => { toast.error(e.message); setList([]); });
  }, []);

  if (!list) return <Loading />;

  if (!list.length) {
    return <div className="ak-done"><p className="ak-muted">{p.p_empty}</p></div>;
  }

  const copy = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success(p.p_copied);
  };

  return (
    <>
      <p className="ak-muted small" style={{ marginBottom: 14 }}>{p.p_help}</p>
      <div className="ak-pgrid">
        {list.map((c) => (
          <div key={c.code} className="ak-pcard">
            <div className="ak-pcard__pct">−{c.percent}%</div>
            <div className="ak-pcard__body">
              <b>{c.code}</b>
              <small className="ak-muted">
                {c.personal ? p.p_personal : p.p_all}
                {c.expires ? ` · ${p.p_until} ${fmtDate(c.expires, lang).split(",")[0]}` : ""}
              </small>
            </div>
            <button className="ak-icon-btn" onClick={() => copy(c.code)} aria-label={p.p_copy}><Copy size={15} /></button>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- Адреса ---------- */
function AddrTab({ p, me, setMe }) {
  const [label, setLabel] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const list = me.addresses || [];

  const add = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    try {
      setMe(await api("/me/addresses", { method: "POST", body: { label, address: text } }));
      setLabel(""); setText("");
      toast.success(p.a_ok);
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const remove = async (id) => {
    try { setMe(await api(`/me/addresses/${id}`, { method: "DELETE" })); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div className="ak-stack">
      {list.length === 0 ? (
        <p className="ak-muted ak-empty">{p.a_empty}</p>
      ) : (
        list.map((a) => (
          <div key={a.id} className="ak-addr">
            <MapPin size={18} />
            <div>
              <b>{a.label}</b>
              <small className="ak-muted">{a.address}</small>
            </div>
            <button className="ak-icon-btn" onClick={() => remove(a.id)} aria-label="Delete"><Trash2 size={15} /></button>
          </div>
        ))
      )}

      <form className="ak-book__form" onSubmit={add}>
        <label className="ak-field">
          <span>{p.a_label}</span>
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={p.a_label_ph} maxLength={30} />
        </label>
        <label className="ak-field">
          <span>{p.a_text}</span>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={p.a_text_ph} maxLength={200} />
        </label>
        <button type="submit" className="ak-btn ak-btn--gold" disabled={busy}>
          {busy ? <LoaderCircle size={16} className="ak-spin" /> : <><Plus size={16} /> {p.a_add}</>}
        </button>
      </form>
    </div>
  );
}

/* ---------- Уведомления ---------- */
function NotifTab({ p, me, setMe, lang }) {
  const [items, setItems] = useState(null);
  const prefs = me.prefs || { orders: true, promo: true, news: true };

  useEffect(() => {
    api("/notifications").then((d) => setItems(d.items)).catch(() => setItems([]));
  }, [prefs.orders, prefs.promo, prefs.news]);

  const toggle = async (key) => {
    try {
      setMe(await api("/me/prefs", { method: "POST", body: { ...prefs, [key]: !prefs[key] } }));
      toast.success(p.n_saved);
    } catch (e) { toast.error(e.message); }
  };

  const rows = [["orders", p.n_orders], ["promo", p.n_promo], ["news", p.n_news]];

  return (
    <div className="ak-stack">
      <div className="ak-book__form">
        {rows.map(([key, label]) => (
          <div key={key} className="ak-sumrow ak-sumrow--center">
            <span>{label}</span>
            <button
              type="button"
              role="switch"
              aria-checked={prefs[key]}
              aria-label={label}
              className={`ak-switch ${prefs[key] ? "is-on" : ""}`}
              onClick={() => toggle(key)}
            />
          </div>
        ))}
      </div>

      <div className="ak-book__form">
        <h3>{p.n_list}</h3>
        {!items ? <Loading /> : items.length === 0 ? (
          <p className="ak-muted small">{p.n_empty}</p>
        ) : (
          items.slice(0, 8).map((n) => (
            <div key={n.id} className="ak-nrow">
              <b>{n.title}</b>
              {n.text && <p className="ak-muted small">{n.text}</p>}
              <small className="ak-muted">{fmtDate(n.createdAt, lang)}</small>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- Удаление аккаунта ---------- */
function DangerZone({ p, onDeleted }) {
  const [ask, setAsk] = useState(false);
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);

  const del = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    try {
      await api("/me", { method: "DELETE", body: { password: pass } });
      toast.success(p.d_ok);
      onDeleted();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <section className="ak-danger">
      <h3>{p.d_title}</h3>
      <p className="ak-muted small">{p.d_text}</p>
      {!ask ? (
        <button className="ak-btn ak-btn--danger" onClick={() => setAsk(true)}><Trash2 size={16} /> {p.d_btn}</button>
      ) : (
        <form onSubmit={del} className="ak-danger__form">
          <p className="small">{p.d_ask}</p>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" aria-label={p.cur_pass} />
          <div className="ak-danger__btns">
            <button type="submit" className="ak-btn ak-btn--red" disabled={busy || !pass}>
              {busy ? <LoaderCircle size={16} className="ak-spin" /> : p.d_confirm}
            </button>
            <button type="button" className="ak-btn ak-btn--ghost" onClick={() => { setAsk(false); setPass(""); }}>{p.d_cancel}</button>
          </div>
        </form>
      )}
    </section>
  );
}

/* ---------- Страница ---------- */
export default function SettingsPage() {
  const { lang = "ru", t = (k) => k, cart } = useOutletContext() || {};
  const p = PROFILE[lang];
  const navigate = useNavigate();
  const [tab, setTab] = useState("data");
  const [me, setMeState] = useState(session.user() || {});

  const setMe = (u) => { session.setUser(u); setMeState(u); };

  useEffect(() => {
    api("/me").then(setMe).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = () => { session.clear(); navigate("/login"); };

  return (
    <section className="ak-section ak-section--tight2 ak-pagein">
      <div className="ak-container ak-narrow">
        <div className="ak-title">
          <h1>{p.title}</h1>
          <p>{p.sub}</p>
        </div>

        <div className="ak-tabs" role="tablist">
          {TABS.map(([id, Icon]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "is-on" : ""} onClick={() => setTab(id)}>
              <Icon size={16} /> {p.tabs[id]}
            </button>
          ))}
        </div>

        <div key={tab} className="ak-fx-in">
          {tab === "data" && <DataTab p={p} me={me} setMe={setMe} />}
          {tab === "orders" && <OrdersTab p={p} lang={lang} t={t} cart={cart} navigate={navigate} />}
          {tab === "promos" && <PromosTab p={p} lang={lang} />}
          {tab === "addr" && <AddrTab p={p} me={me} setMe={setMe} />}
          {tab === "notif" && <NotifTab p={p} me={me} setMe={setMe} lang={lang} />}
        </div>

        <button className="ak-btn ak-btn--ghost ak-btn--block" style={{ marginTop: 28 }} onClick={logout}>
          <LogOut size={16} /> {p.logout}
        </button>

        {me.role !== "admin" && (
          <DangerZone p={p} onDeleted={() => { session.clear(); navigate("/home"); }} />
        )}
      </div>
    </section>
  );
}
