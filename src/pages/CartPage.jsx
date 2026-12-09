import { Link, useOutletContext } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { UI } from "../db/ui";
import Photo from "../components/Photo";

const fmt = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ");
const nameOf = (d, lang) => (typeof d.name === "string" ? d.name : d.name[lang]);

export default function CartPage() {
  const { lang = "ru", t = (k) => k, cart } = useOutletContext();
  const u = UI[lang].cart;

  return (
    <section className="ak-section ak-section--tight2 ak-pagein">
      <div className="ak-container">
        <div className="ak-title ak-fx-in" style={{ "--i": 0 }}>
          <h1><ShoppingBag size={30} className="ak-wiggle" /> {u.title}</h1>
          <p>{u.sub}</p>
        </div>

        {cart.items.length === 0 ? (
          <div className="ak-done ak-fx-in" style={{ "--i": 1 }}>
            <ShoppingBag size={52} className="ak-float" />
            <p className="ak-muted">{u.empty}</p>
            <Link to="/menu" className="ak-btn ak-btn--gold">{u.back}</Link>
          </div>
        ) : (
          <div className="ak-cartpg">
            <div className="ak-cartlist">
              {cart.items.map((i, idx) => (
                <div key={i.id} className="ak-citem ak-slide-in" style={{ "--i": idx }}>
                  <div className="ak-citem__img">
                    <Photo src={i.img} fallback="🍽" />
                  </div>
                  <div className="ak-citem__name">
                    <b>{nameOf(i, lang)}</b>
                    <small className="ak-muted">{fmt(i.price)} {t("currency")}</small>
                  </div>
                  <div className="ak-qty">
                    <button onClick={() => cart.changeQty(i.id, -1)} aria-label="-"><Minus size={12} /></button>
                    <b key={i.qty} className="ak-bump">{i.qty}</b>
                    <button onClick={() => cart.changeQty(i.id, 1)} aria-label="+"><Plus size={12} /></button>
                  </div>
                  <b key={i.price * i.qty} className="ak-citem__sum ak-bump">{fmt(i.price * i.qty)} {t("currency")}</b>
                  <button className="ak-citem__x" onClick={() => cart.removeItem(i.id)} aria-label="Remove">
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>

            <aside className="ak-sum ak-fx-in" style={{ "--i": 2 }}>
              <span className="ak-muted">{u.total}</span>
              <b key={cart.total} className="ak-bump">{fmt(cart.total)} {t("currency")}</b>
              <Link to="/checkout" className="ak-btn ak-btn--red ak-btn--block">{u.checkout}</Link>
              <button className="ak-btn ak-btn--ghost ak-btn--block" onClick={cart.clearCart}>{u.clear}</button>
            </aside>
          </div>
        )}

        <Link to="/menu" className="ak-back"><ArrowLeft size={16} /> {u.back}</Link>
      </div>
    </section>
  );
}
