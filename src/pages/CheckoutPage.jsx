import { useEffect, useState } from "react";
import { Link, Navigate, useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { Banknote, CheckCircle2, CreditCard, LoaderCircle, MapPin, ShoppingBag, Store, Utensils } from "lucide-react";
import CardBox from "../components/CardBox";
import Confetti from "../components/Confetti";
import { CHK } from "../db/profile";
import { UI } from "../db/ui";
import { api, session } from "../lib/api";

const fmt = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ");
const nameOf = (d) => (typeof d.name === "string" ? d.name : d.name.ru);

export default function CheckoutPage() {
  const { lang = "ru", t = (k) => k, cart } = useOutletContext();
  const u = { ...UI[lang].checkout, ...CHK[lang] };

  const [type, setType] = useState("delivery");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [payment, setPayment] = useState("cash");
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState(null);
  const [saved, setSaved] = useState(session.user()?.addresses || []);
  const [cfg, setCfg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api("/config").then(setCfg).catch(() => {});
    api("/me").then((me) => { session.setUser(me); setSaved(me.addresses || []); }).catch(() => {});
  }, []);

  if (!cart.items.length && !done) return <Navigate to="/cart" replace />;

  if (done) {
    return (
      <section className="ak-section ak-section--tight2">
        <div className="ak-container ak-done">
          <Confetti />
          <CheckCircle2 size={56} />
          <h2 className="ak-fx-in" style={{ "--i": 1 }}>{u.ok_t}</h2>
          <p className="ak-muted ak-fx-in" style={{ "--i": 2 }}>{u.ok_b}</p>
          <Link to="/menu" className="ak-btn ak-btn--gold ak-fx-in" style={{ "--i": 3 }}>{u.to_menu}</Link>
        </div>
      </section>
    );
  }

  const discount = promo ? Math.round((cart.total * promo.percent) / 100) : 0;
  const final = cart.total - discount;

  const applyPromo = async () => {
    if (!code.trim()) return;
    try {
      const d = await api("/promo/check", { method: "POST", body: { code, total: cart.total } });
      setPromo(d);
      toast.success(u.promo_ok.replace("{p}", d.percent));
    } catch (e) {
      setPromo(null);
      toast.error(e.message);
    }
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (type === "delivery" && address.trim().length < 5) return toast.error(u.e_address);
    setLoading(true);
    try {
      await api("/orders", {
        method: "POST",
        body: {
          items: cart.items.map((i) => ({ id: i.id, name: nameOf(i), price: i.price, qty: i.qty })),
          type, address, payment, comment, promo: promo?.code || "",
        },
      });
      cart.clearCart();
      setDone(true);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ak-section ak-section--tight2 ak-pagein">
      <div className="ak-container">
        <div className="ak-title ak-fx-in" style={{ "--i": 0 }}>
          <h1><ShoppingBag size={30} className="ak-wiggle" /> {u.title}</h1>
          <p>{u.sub}</p>
        </div>

        <form className="ak-cartpg" onSubmit={submit} noValidate>
          <div className="ak-book__form">
            <div className="ak-field ak-fx-in" style={{ "--i": 1 }}>
              <span>{u.type}</span>
              <div className="ak-opts">
                <button type="button" className={type === "delivery" ? "is-on" : ""} onClick={() => setType("delivery")}><MapPin size={16} /> {u.t_delivery}</button>
                <button type="button" className={type === "pickup" ? "is-on" : ""} onClick={() => setType("pickup")}><Store size={16} /> {u.t_pickup}</button>
                <button type="button" className={type === "dine" ? "is-on" : ""} onClick={() => setType("dine")}><Utensils size={16} /> {u.t_dine}</button>
              </div>
            </div>

            {type === "delivery" && (
              <div className="ak-field ak-expand">
                <span>{u.address}</span>
                {saved.length > 0 && (
                  <div className="ak-chips" aria-label={u.saved_addr}>
                    {saved.map((a) => (
                      <button
                        type="button"
                        key={a.id}
                        className={address === a.address ? "is-on" : ""}
                        onClick={() => setAddress(a.address)}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
                <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder={u.ph_address} />
              </div>
            )}

            <div className="ak-field ak-fx-in" style={{ "--i": 2 }}>
              <span>{u.pay}</span>
              <div className="ak-opts ak-opts--2">
                <button type="button" className={payment === "cash" ? "is-on" : ""} onClick={() => setPayment("cash")}><Banknote size={16} /> {u.p_cash}</button>
                <button type="button" className={payment === "card" ? "is-on" : ""} onClick={() => setPayment("card")}><CreditCard size={16} /> {u.p_card}</button>
              </div>
            </div>

            {payment === "card" && (
              <div className="ak-field ak-expand">
                <p className="ak-muted small">{u.card_help}</p>
                <CardBox cfg={cfg} label={u.p_card} empty={u.no_card} />
              </div>
            )}

            <label className="ak-field ak-fx-in" style={{ "--i": 3 }}>
              <span>{u.comment}</span>
              <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
            </label>
          </div>

          <aside className="ak-sum ak-fx-in" style={{ "--i": 2 }}>
            {cart.items.map((i, idx) => (
              <div key={i.id} className="ak-sumrow ak-slide-in" style={{ "--i": idx }}>
                <span>{nameOf(i)} × {i.qty}</span>
                <b>{fmt(i.price * i.qty)}</b>
              </div>
            ))}

            <div className="ak-promo-in">
              <input
                value={code}
                onChange={(e) => { setCode(e.target.value.toUpperCase()); setPromo(null); }}
                placeholder={u.promo_ph}
                aria-label={u.promo_ph}
              />
              <button type="button" className="ak-btn ak-btn--ghost ak-btn--sm" onClick={applyPromo}>{u.promo_apply}</button>
            </div>

            {discount > 0 && (
              <div className="ak-sumrow ak-sumrow--ok ak-expand">
                <span>{u.discount} ({promo.percent}%)</span>
                <b>−{fmt(discount)}</b>
              </div>
            )}

            <span className="ak-muted">{u.total}</span>
            <b key={final} className="ak-bump">{fmt(final)} {t("currency")}</b>
            <button type="submit" className="ak-btn ak-btn--red ak-btn--block" disabled={loading}>
              {loading ? <><LoaderCircle size={16} className="ak-spin" /> {u.sending}</> : u.confirm}
            </button>
          </aside>
        </form>
      </div>
    </section>
  );
}
