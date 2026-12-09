import { useEffect, useRef, useState } from "react";

// Плавное появление блока при прокрутке.
// <Reveal delay={120} dir="up|left|right|zoom" as="article" className="...">
export default function Reveal({
  as: Tag = "div",
  delay = 0,
  dir = "up",
  className = "",
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`rv rv--${dir} ${on ? "is-in" : ""} ${className}`}
      style={{ "--d": `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
