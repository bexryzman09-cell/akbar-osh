import { Users } from "lucide-react";
import "../styles/ak-fx.css"; // стили столов подключаются вместе с компонентом

export const SEATS = [2, 2, 4, 4, 2, 4, 4, 6, 4, 4, 6, 8];

const plates = (n) => Array.from({ length: n }, (_, i) => <i key={i} className="ak-pl" />);
const chairs = (n) => Array.from({ length: n }, (_, i) => <i key={i} className="ak-ch" />);

// Один стол со стульями вокруг (вид сверху/спереди).
// state: "free" | "busy" | "sel"
export function TableDraw({ n, seats = 4, state = "free", index = 0, as: Tag = "div", ...rest }) {
  const side = seats >= 8;
  const per = side ? 3 : Math.max(1, Math.round(seats / 2));
  const extra = Tag === "button" ? { type: "button" } : {};

  return (
    <Tag className={`ak-tb is-${state}`} data-s={seats} style={{ "--i": index }} {...extra} {...rest}>
      <span className="ak-tb__row">{chairs(per)}</span>
      <span className="ak-tb__mid">
        {side && <i className="ak-ch ak-ch--s" />}
        <span className="ak-tb__top">
          <span className="ak-pl-row">{plates(per)}</span>
          <b>{n}</b>
          <small><Users size={9} /> {seats}</small>
          <span className="ak-pl-row ak-pl-row--b">{plates(per)}</span>
        </span>
        {side && <i className="ak-ch ak-ch--s" />}
      </span>
      <span className="ak-tb__row ak-tb__row--b">{chairs(per)}</span>
    </Tag>
  );
}

// Схема зала: пол, окна, дверь и столы.
export default function TableMap({ total = 12, busy = [], selected = null, onSelect, compact = false, locked = false }) {
  return (
    <div className={`ak-floor ${compact ? "ak-floor--mini" : ""} ${locked ? "is-locked" : ""}`}>
      <span className="ak-floor__win" aria-hidden="true" />
      <span className="ak-floor__rug" aria-hidden="true" />
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const isBusy = busy.includes(n);
        const state = isBusy ? "busy" : n === selected ? "sel" : "free";
        return (
          <TableDraw
            key={n}
            as="button"
            n={n}
            seats={SEATS[i] ?? 4}
            state={state}
            index={i}
            disabled={isBusy}
            aria-pressed={n === selected}
            aria-label={`${n}`}
            onClick={() => onSelect?.(n)}
          />
        );
      })}
      <span className="ak-floor__door" aria-hidden="true" />
    </div>
  );
}
