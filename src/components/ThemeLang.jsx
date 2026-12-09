import { Moon, Sun } from "lucide-react";
import useTheme from "../hooks/useTheme";

// Переключатель языка (UZ/RU) + темы (светлая/тёмная).
export default function ThemeLang({ lang, setLang }) {
  const { theme, toggle } = useTheme();
  return (
    <div className="ak-tl">
      {setLang && (
        <div className="ak-seg" role="group" aria-label="Language">
          {["uz", "ru"].map((l) => (
            <button key={l} type="button" className={lang === l ? "is-on" : ""} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="ak-iconbtn" onClick={toggle} aria-label="Theme" title="Theme">
        {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
      </button>
    </div>
  );
}
