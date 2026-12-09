import { Suspense, useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import Footer from "../components/Footer";
import Header from "../components/Header";
import Loading from "../components/Loading";
import { TEXT } from "../db/home";
import useCart from "../hooks/useCart";
import "../styles/akbar.css";
import "../styles/akbar-v4.css";

export default function MainLayots() {
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "ru");
  const cart = useCart();

  const changeLang = (l) => {
    setLang(l);
    localStorage.setItem("lang", l);
  };

  const t = useCallback((key) => TEXT[lang][key] ?? key, [lang]);

  return (
    <div className="ak-app">
      <Header lang={lang} setLang={changeLang} t={t} cartCount={cart.count} />
      <main>
        <Suspense fallback={<Loading />}>
          <Outlet context={{ lang, t, cart, addToCart: cart.addToCart }} />
        </Suspense>
      </main>
      <Footer lang={lang} t={t} />
    </div>
  );
}
