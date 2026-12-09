import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight, Armchair, BadgeCheck, Bike, CalendarCheck, Flame, Minus,
  Navigation, Phone, Plus, Search, Star, Truck, Utensils,
} from "lucide-react";
import Reveal from "../components/Reveal";
import TableMap from "../components/TableMap";
import {
  ADDRESS, CATEGORIES, DISHES, FEATURES, FILTERS, IMG, MAP_URL, MARQUEE,
  PHONE, REVIEWS, TABLES,
} from "../db/home";

const ICONS = { flame: Flame, truck: Truck, armchair: Armchair, badge: BadgeCheck };

const fmt = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ");

// <img> с мерцающей заглушкой на время загрузки и плавным появлением.
// Если файла нет — картинка прячется, остаётся градиент.
function Pic({ src, alt = "", className = "" }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <>
      {!loaded && (
        <span
          className="animate-pulse"
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, #2a1d12, #4a3218, #2a1d12)",
          }}
        />
      )}
      <img
        src={src}
        alt={alt}
        className={className}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        style={{ opacity: loaded ? 1 : 0, transition: "opacity .6s ease, transform .8s cubic-bezier(.2,.8,.2,1)" }}
      />
    </>
  );
}

export default function HomePages() {
  // Если страница открыта не внутри MainLayots — работаем без корзины
  const ctx = useOutletContext() || {};
  const { lang = "ru", t = (k) => k, addToCart = () => { } } = ctx;

  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [qty, setQty] = useState({});
  const [table, setTable] = useState(TABLES.defaultSelected);
  const [added, setAdded] = useState(null);

  const dishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISHES.filter(
      (d) =>
        (filter === "all" || d.cat === filter) &&
        (!q || d.name[lang].toLowerCase().includes(q) || d.desc[lang].toLowerCase().includes(q))
    );
  }, [filter, query, lang]);

  const setQ = (id, delta) =>
    setQty((s) => ({ ...s, [id]: Math.max(1, (s[id] || 1) + delta) }));

  const free = TABLES.total - TABLES.busy.length;
  const marquee = [...MARQUEE[lang], ...MARQUEE[lang]];

  const add = (d) => {
    addToCart(d, qty[d.id] || 1);
    setQty((s) => ({ ...s, [d.id]: 1 }));
    setAdded(d.id);
    setTimeout(() => setAdded((cur) => (cur === d.id ? null : cur)), 700);
  };

  return (
    <>
      {/* HERO */}
      <section className="ak-hero" id="home">
        <div className="ak-hero__text ak-stagger">
          <div className="ak-hero__badges">
            <span className="ak-pill"><i /> {t("hero_badge")}</span>
            <span className="ak-muted small">★ {t("hero_rating")}</span>
          </div>
          <h1 className="ak-hero__title">
            {t("hero_t1")} <span className="gold-grad">{t("hero_t2")}</span>
          </h1>
          <p className="ak-hero__lead">{t("hero_text")}</p>
          <div className="ak-hero__btns">
            <a href="#menu" className="ak-btn ak-btn--red"><Utensils size={16} /> {t("btn_menu")}</a>
            <a href="#booking" className="ak-btn ak-btn--ghost"><CalendarCheck size={16} /> {t("btn_book")}</a>
          </div>
          <div className="ak-stats">
            {[1, 2, 3].map((n) => (
              <div key={n} className="ak-stat-pop" style={{ "--i": n }}>
                <b>{t(`stat${n}_v`)}</b>
                <span>{t(`stat${n}_l`)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ak-hero__media ak-hero-in">
          <Pic src={IMG.hero} alt="Плов" />
          <div className="ak-hero__cards">
            <div className="ak-mini ak-float">
              <span className="ak-mini__ic"><Bike size={18} /></span>
              <div><b>{t("card_delivery")}</b><small>{t("card_delivery_sub")}</small></div>
            </div>
            <div className="ak-mini ak-mini--gold ak-float ak-float--b">
              <span className="ak-mini__ic"><Flame size={18} /></span>
              <div><b>{t("card_day")}</b><small>{t("card_day_sub")}</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="ak-marquee">
        <div className="ak-marquee__track">
          {marquee.map((w, i) => (
            <span key={i}>{w} <em>✦</em></span>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <Reveal as="section" className="ak-section" id="about">
        <div className="ak-container">
          <div className="ak-head ak-head--center">
            <div className="ak-eyebrow ak-eyebrow--lines">{t("cat_eyebrow")}</div>
            <h2>{t("cat_title")}</h2>
            <p className="ak-muted">{t("cat_sub")}</p>
          </div>
          <div className="ak-cats">
            {CATEGORIES.map((c, i) => (
              <Reveal
                as="a"
                key={c.id}
                href="#menu"
                className="ak-cat"
                delay={i * 90}
                onClick={() => setFilter(c.id)}
              >
                <Pic src={c.img} />
                <div className="ak-cat__top">
                  <span className="ak-sq"><Flame size={14} /></span>
                  <span className="ak-chip">{c.count} {t(c.unit)}</span>
                </div>
                <div className="ak-cat__bottom">
                  <div>
                    <b>{t(c.key)}</b>
                    <small>{t("cat_view")}</small>
                  </div>
                  <span className="ak-round"><ArrowRight size={14} /></span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>

      {/* POPULAR */}
      <section className="ak-section ak-section--alt" id="menu">
        <div className="ak-container">
          <Reveal className="ak-head ak-head--row">
            <div>
              <div className="ak-eyebrow">{t("pop_eyebrow")}</div>
              <h2>{t("pop_title")}</h2>
            </div>
            <div className="ak-tools">
              <label className="ak-search">
                <Search size={14} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("search")}
                />
              </label>
              <a href="#menu" className="ak-btn ak-btn--gold ak-btn--sm">{t("all_menu")}</a>
            </div>
          </Reveal>

          <div className="ak-filters">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                className={filter === f.id ? "is-on" : ""}
                onClick={() => setFilter(f.id)}
              >
                {t(f.key)}
              </button>
            ))}
          </div>

          {dishes.length === 0 ? (
            <p className="ak-muted ak-empty">{t("nothing")}</p>
          ) : (
            <div className="ak-dishes" key={`${filter}-${lang}`}>
              {dishes.map((d, idx) => (
                <Reveal as="article" key={d.id} className="ak-dish" delay={(idx % 4) * 80}>
                  <div className="ak-dish__img">
                    <Pic src={d.img} alt={d.name[lang]} />
                    <span className="ak-badge">{d.badge[lang]}</span>
                    <span className="ak-rate"><Star size={11} /> {d.rating.toFixed(1)}</span>
                  </div>
                  <div className="ak-dish__body">
                    <h3>{d.name[lang]}</h3>
                    <p>{d.desc[lang]}</p>
                    <div className="ak-dish__foot">
                      <div className="ak-price">{fmt(d.price)} <small>{t("currency")}</small></div>
                      <div className="ak-qty">
                        <button onClick={() => setQ(d.id, -1)} aria-label="-"><Minus size={11} /></button>
                        <b key={qty[d.id] || 1} className="ak-bump">{qty[d.id] || 1}</b>
                        <button onClick={() => setQ(d.id, 1)} aria-label="+"><Plus size={11} /></button>
                      </div>
                      <button
                        className={`ak-add ${added === d.id ? "is-added" : ""}`}
                        onClick={() => add(d)}
                        aria-label="Add"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* WHY + BOOKING */}
      <section className="ak-section" id="booking">
        <div className="ak-container ak-why">
          <Reveal>
            <div className="ak-eyebrow">{t("why_eyebrow")}</div>
            <h2>{t("why_title")}</h2>
            <div className="ak-features">
              {FEATURES.map((f, i) => {
                const Icon = ICONS[f.icon];
                return (
                  <Reveal key={f.icon} className="ak-feature" delay={i * 100}>
                    <span className="ak-sq"><Icon size={16} /></span>
                    <b>{f.title[lang]}</b>
                    <p>{f.text[lang]}</p>
                  </Reveal>
                );
              })}
            </div>
          </Reveal>

          <Reveal className="ak-booking" delay={150}>
            <Pic src={IMG.hall} />
            <div className="ak-booking__card">
              <div className="ak-booking__top">
                <h3>{t("book_title")}</h3>
                <span className="ak-open"><i /> {free} {t("book_free")}</span>
              </div>
              <TableMap
                compact
                total={TABLES.total}
                busy={TABLES.busy}
                selected={table}
                onSelect={setTable}
              />
              <div className="ak-legend">
                <span><i className="g" /> {t("lg_free")}</span>
                <span><i className="r" /> {t("lg_busy")}</span>
                <span><i className="y" /> {t("lg_sel")}</span>
              </div>
              <Link to="/booking" className="ak-btn ak-btn--red ak-btn--block">
                {t("book_btn").replace("{n}", table)}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* GALLERY + REVIEWS */}
      <section className="ak-section">
        <div className="ak-container">
          <Reveal className="ak-head ak-head--center">
            <div className="ak-eyebrow ak-eyebrow--lines">{t("gal_eyebrow")}</div>
            <h2>{t("gal_title")}</h2>
            <p className="ak-muted">{t("gal_sub")}</p>
          </Reveal>
          <div className="ak-gallery">
            {IMG.gallery.map((src, i) => (
              <Reveal key={i} className="ak-gallery__item" delay={i * 70}>
                <Pic src={src} />
                {i === IMG.gallery.length - 1 && (
                  <span className="ak-more">{t("gal_more")}</span>
                )}
              </Reveal>
            ))}
          </div>

          <div className="ak-reviews">
            {REVIEWS.map((r, i) => (
              <Reveal as="figure" key={r.name} className="ak-review" delay={i * 120}>
                <div className="ak-stars">
                  {Array.from({ length: 5 }).map((_, k) => <Star key={k} size={13} style={{ "--k": k }} />)}
                </div>
                <blockquote>“{r.text[lang]}”</blockquote>
                <figcaption>
                  <span className="ak-avatar">{r.name[0]}</span>
                  <div><b>{r.name}</b><small>{t("guest")}</small></div>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <Reveal as="section" className="ak-section ak-section--tight">
        <div className="ak-container">
          <div className="ak-cta">
            <div className="ak-cta__text">
              <div className="ak-eyebrow ak-eyebrow--light">{t("cta_eyebrow")}</div>
              <h2>{t("cta_title")}</h2>
              <div className="ak-cta__btns">
                <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="ak-btn ak-btn--dark">
                  <Phone size={14} /> {PHONE}
                </a>
                <a href={MAP_URL} target="_blank" rel="noreferrer" className="ak-btn ak-btn--outline-light">
                  <Navigation size={14} /> {t("cta_route")}
                </a>
              </div>
              <span className="visually-hidden">{ADDRESS[lang]}</span>
            </div>
            <div className="ak-cta__img">
              <Pic src={IMG.cta} />
            </div>
          </div>
        </div>
      </Reveal>
    </>
  );
}
