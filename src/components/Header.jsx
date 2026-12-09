import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { LayoutDashboard, LogOut, Menu, Moon, ShoppingBag, Sun, User, X } from "lucide-react";
import { NAV } from "../db/home";
import { session } from "../lib/api";
import NotificationBell from "./NotificationBell";

export default function Header({ lang, setLang, t, cartCount = 0 }) {
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem("theme") !== "light");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const logged = !!Cookies.get("token");
  const isAdmin = session.user()?.role === "admin";
  const L = lang === "uz"
    ? { theme: "Mavzu", admin: "Admin", out: "Chiqish" }
    : { theme: "Тема", admin: "Админка", out: "Выйти" };

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logout = () => {
    session.clear();
    setOpen(false);
    navigate("/login");
  };

  return (
    <header className={`ak-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="ak-header__in">
        <Link to="/home" className="ak-logo">
          <span className="ak-logo__mark">A</span>
          <span>
            <span className="ak-logo__name">AKBAR OSH</span>
            <span className="ak-logo__sub">{t("brand_sub")}</span>
          </span>
        </Link>

        <nav className={`ak-nav ${open ? "is-open" : ""}`}>
          {NAV.map((n) => (
            <NavLink
              key={n.key}
              to={n.to}
              className={({ isActive }) => (isActive ? "is-active" : "")}
              onClick={() => setOpen(false)}
            >
              {t(n.key)}
            </NavLink>
          ))}

          {/* только на телефоне */}
          <div className="ak-nav__extra">
            <button className="ak-btn ak-btn--ghost ak-btn--sm" onClick={() => setDark((d) => !d)}>
              {dark ? <Moon size={14} /> : <Sun size={14} />} {L.theme}
            </button>
            {logged && isAdmin && (
              <Link to="/admin" className="ak-btn ak-btn--ghost ak-btn--sm" onClick={() => setOpen(false)}>
                <LayoutDashboard size={14} /> {L.admin}
              </Link>
            )}
            {logged && (
              <button className="ak-btn ak-btn--ghost ak-btn--sm" onClick={logout}>
                <LogOut size={14} /> {L.out}
              </button>
            )}
          </div>
        </nav>

        <div className="ak-actions">
          <div className="ak-lang">
            {["uz", "ru"].map((l) => (
              <button key={l} className={lang === l ? "is-on" : ""} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          <button className="ak-icon-btn ak-desk" onClick={() => setDark((d) => !d)} aria-label="Theme">
            {dark ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {logged && <NotificationBell lang={lang} />}

          <Link to="/cart" className="ak-icon-btn ak-cart" aria-label="Cart">
            <ShoppingBag size={16} />
            {cartCount > 0 && <span className="ak-cart__badge">{cartCount}</span>}
          </Link>

          {logged ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="ak-icon-btn ak-desk" aria-label="Admin"><LayoutDashboard size={16} /></Link>
              )}
              <Link to="/settings" className="ak-icon-btn" aria-label="Profile"><User size={16} /></Link>
              <button className="ak-icon-btn ak-desk" onClick={logout} aria-label="Logout"><LogOut size={16} /></button>
            </>
          ) : (
            <Link to="/login" className="ak-icon-btn" aria-label="Login"><User size={16} /></Link>
          )}

          <button className="ak-icon-btn ak-burger" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
