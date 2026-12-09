import { Link, useOutletContext } from "react-router-dom";
import { Armchair, BadgeCheck, Flame, Truck } from "lucide-react";
import Reveal from "../components/Reveal";
import { FEATURES, IMG } from "../db/home";
import { PAGES } from "../db/pages";

const ICONS = { flame: Flame, truck: Truck, armchair: Armchair, badge: BadgeCheck };

export default function AboutPage() {
  const { lang = "ru", t = (k) => k } = useOutletContext() || {};
  const p = PAGES[lang].about;

  return (
    <>
      <section className="ak-page-hero ak-pagein">
        <div className="ak-container">
          <div className="ak-eyebrow ak-fx-in" style={{ "--i": 0 }}>{p.eyebrow}</div>
          <h1 className="ak-fx-in" style={{ "--i": 1 }}>{p.title}</h1>
          <p className="ak-muted ak-fx-in" style={{ "--i": 2 }}>{p.sub}</p>
        </div>
      </section>

      <section className="ak-section ak-section--tight2">
        <div className="ak-container ak-why">
          <Reveal>
            <h2>{p.story_t}</h2>
            <p className="ak-muted ak-text">{p.story_1}</p>
            <p className="ak-muted ak-text">{p.story_2}</p>
            <div className="ak-stats">
              {[1, 2, 3].map((n) => (
                <div key={n} className="ak-stat-pop" style={{ "--i": n }}>
                  <b>{t(`stat${n}_v`)}</b>
                  <span>{t(`stat${n}_l`)}</span>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal className="ak-about__img ak-zoomwrap" delay={150}>
            <img src={IMG.hall} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />
          </Reveal>
        </div>
      </section>

      <section className="ak-section ak-section--alt">
        <div className="ak-container">
          <Reveal className="ak-head ak-head--center">
            <h2>{p.values_t}</h2>
          </Reveal>
          <div className="ak-values">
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
        </div>
      </section>

      <section className="ak-section">
        <div className="ak-container">
          <Reveal className="ak-head ak-head--center">
            <h2>{p.path_t}</h2>
          </Reveal>
          <div className="ak-timeline">
            {p.path.map((s, i) => (
              <Reveal key={s.y} className="ak-timeline__item" delay={i * 120}>
                <b>{s.y}</b>
                <span>{s.t}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Reveal as="section" className="ak-section ak-section--tight">
        <div className="ak-container">
          <div className="ak-cta" style={{ minHeight: 200 }}>
            <div className="ak-cta__text">
              <h2>{p.cta_t}</h2>
              <div className="ak-cta__btns">
                <Link to="/booking" className="ak-btn ak-btn--dark">{p.cta_b}</Link>
              </div>
            </div>
            <div className="ak-cta__img">
              <img src={IMG.cta} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />
            </div>
          </div>
        </div>
      </Reveal>
    </>
  );
}
