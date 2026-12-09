import { useCallback, useState } from "react";
import { TEXT } from "../db/home";

export default function useT() {
  const [lang, setLangState] = useState(() => localStorage.getItem("lang") || "ru");

  const setLang = (l) => {
    setLangState(l);
    localStorage.setItem("lang", l);
  };

  const t = useCallback((key) => TEXT[lang]?.[key] ?? key, [lang]);

  return { lang, setLang, t };
}