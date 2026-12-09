// Лёгкое конфетти на чистом CSS (для экранов успеха)
const COLORS = ["#f5c15b", "#e63946", "#ffe9a8", "#ff8a5b", "#ffffff"];

export default function Confetti({ count = 26 }) {
  return (
    <div className="ak-confetti" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <i
          key={i}
          style={{
            "--x": `${((i * 37) % 100) - 50}vw`,
            "--y": `${-30 - ((i * 13) % 40)}vh`,
            "--r": `${(i * 47) % 360}deg`,
            "--dl": `${(i % 7) * 60}ms`,
            "--c": COLORS[i % COLORS.length],
            left: "50%",
          }}
        />
      ))}
    </div>
  );
}
