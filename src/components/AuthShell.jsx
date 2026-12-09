import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ThemeLang from "./ThemeLang";

// Оболочка для login / register / forgot. Тема и язык переключаются прямо здесь.
export default function AuthShell({ title, subtitle, lang, setLang, backLabel, children }) {
  return (
    <div className="ak-auth">
      <div className="ak-auth__blobs" aria-hidden="true"><i /><i /><i /></div>

      <header className="ak-auth__bar">
        <Link to="/home" className="ak-auth__back"><ArrowLeft size={16} /> {backLabel}</Link>
        <ThemeLang lang={lang} setLang={setLang} />
      </header>

      <main className="ak-auth__main">
        <div className="ak-auth__card">
          <div className="ak-auth__logo">
            <span>A</span>
            <div><b>AKBAR OSH</b><small>{lang === "uz" ? "O‘ZBEK OSHXONASI" : "УЗБЕКСКАЯ КУХНЯ"}</small></div>
          </div>
          <h1>{title}</h1>
          {subtitle && <p className="ak-auth__sub">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  );
}
