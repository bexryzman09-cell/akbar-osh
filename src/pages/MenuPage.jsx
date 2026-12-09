import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Search, X } from "lucide-react";
import Photo from "../components/Photo";
import { MENU, MENU_CATS } from "../db/menu";
import { UI } from "../db/ui";

const fmt = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ");

export default function MenuPage() {
  const { lang = "ru", t = (k) => k, addToCart = () => {} } = useOutletContext() || {};
  const u = UI[lang].menu;
  const [cat, setCat] = useState("plov");
  const [query, setQuery] = useState("");

  // Пока в поле есть текст, ищем по всем категориям и на обоих языках
  const q = query.trim().toLowerCase();
  const list = q
    ? MENU.filter((d) => `${d.name.ru} ${d.name.uz}`.toLowerCase().includes(q))
    : MENU.filter((d) => d.cat === cat);

  const add = (d) => {
    addToCart(d, 1);
    toast.success(`${d.name[lang]} — ${u.added}`);
  };

  return (
    <section className="ak-section ak-section--tight2 ak-pagein">
      <div className="ak-container">
        <div className="ak-title ak-fx-in" style={{ "--i": 0 }}>
          <h1>{u.title}</h1>
          <p>{u.sub}</p>
        </div>

        <label className="ak-msearch ak-fx-in" style={{ "--i": 1 }}>
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear"><X size={16} /></button>
          )}
        </label>

        {!q && (
          <div className="ak-filters ak-filters--center ak-fx-in" style={{ "--i": 2 }}>
            {MENU_CATS.map((c) => (
              <button key={c.id} className={cat === c.id ? "is-on" : ""} onClick={() => setCat(c.id)}>
                {c[lang]}
              </button>
            ))}
          </div>
        )}

        {list.length === 0 ? (
          <p className="ak-muted ak-empty">{t("nothing")}</p>
        ) : (
          <div className="ak-mgrid" key={q ? "search" : cat}>
            {list.map((d, idx) => (
              <article key={d.id} className="ak-mcard ak-fx-in" style={{ "--i": Math.min(idx, 10) }}>
                <div className="ak-mcard__img">
                  <Photo
                    src={d.img}
                    alt={d.name[lang]}
                    fallback={d.e || MENU_CATS.find((c) => c.id === d.cat)?.emoji}
                  />
                </div>
                <div className="ak-mcard__foot">
                  <div>
                    <b>{d.name[lang]}</b>
                    <small>{fmt(d.price)} {t("currency")}</small>
                  </div>
                  <button className="ak-add" onClick={() => add(d)} aria-label="Add"><Plus size={16} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
