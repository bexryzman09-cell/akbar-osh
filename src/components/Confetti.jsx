const COLORS = ["#e0b25a", "#d63a2f", "#f4e3b8", "#7bc47f", "#ff8a4c"];
const ITEMS = Array.from({ length: 26 }, (_, i) => ({
  x: `${(i * 37) % 100}%`,
  c: COLORS[i % COLORS.length],
  dl: `${(i % 9) * 0.07}s`,
  r: `${(i * 53) % 360}deg`,
}));

// Простое конфетти на чистом CSS. Родитель должен быть position: relative.
export default function Confetti() {
  return (
    <div className="ak-confetti" aria-hidden="true">
      {ITEMS.map((p, i) => (
        <i key={i} style={{ "--x": p.x, "--c": p.c, "--dl": p.dl, "--r": p.r }} />
      ))}
    </div>
  );
}
