import { Clock, MapPin, Phone, Send } from "lucide-react";
import { ADDRESS, PHONE } from "../db/home";

// Открыто: Пн–Пт 08:00–23:00, Сб–Вс 09:00–00:00
function isOpenNow() {
  const d = new Date();
  const day = d.getDay(); // 0 = Вс
  const h = d.getHours() + d.getMinutes() / 60;
  const weekend = day === 0 || day === 6;
  return weekend ? h >= 9 : h >= 8 && h < 23;
}

export default function Footer({ lang, t }) {
  const open = isOpenNow();
  return (
    <footer className="ak-footer" id="contacts">
      <div className="ak-container ak-footer__grid">
        <div>
          <div className="ak-footer__brand">AKBAR OSH</div>
          <p className="ak-muted">{t("f_about")}</p>
          <div className="ak-socials">
            <a href="#" aria-label="Instagram">IG</a>
            <a href="#" aria-label="Telegram"><Send size={14} /></a>
            <a href="#" aria-label="Facebook">f</a>
            <a href={`tel:${PHONE.replace(/\s/g, "")}`} aria-label="Phone"><Phone size={14} /></a>
          </div>
        </div>

        <div>
          <h4>{t("f_nav")}</h4>
          <ul className="ak-footer__list">
            <li><a href="#home">{t("nav_home")}</a></li>
            <li><a href="#menu">{t("nav_menu")}</a></li>
            <li><a href="#booking">{t("nav_booking")}</a></li>
            <li><a href="#menu">{t("f_delivery")}</a></li>
          </ul>
        </div>

        <div>
          <h4>{t("f_contacts")}</h4>
          <ul className="ak-footer__list ak-footer__list--icons">
            <li><MapPin size={14} /> {ADDRESS[lang]}</li>
            <li><Phone size={14} /> {PHONE}</li>
            <li><Clock size={14} /> {t("f_daily")}</li>
          </ul>
        </div>

        <div>
          <h4>{t("f_hours")}</h4>
          <div className="ak-hours">
            <div><span>{t("f_wd")}</span><b>08:00 – 23:00</b></div>
            <div><span>{t("f_we")}</span><b className="gold">09:00 – 00:00</b></div>
            <div className={open ? "ak-open" : "ak-closed"}>
              <i /> {open ? t("f_open") : t("f_closed")}
            </div>
          </div>
        </div>
      </div>

      <div className="ak-container ak-footer__bottom">
        <span>{t("f_copy")}</span>
        <span>{t("f_pay")}</span>
      </div>
    </footer>
  );
}