import { Copy } from "lucide-react";
import { toast } from "sonner";

export default function CardBox({ cfg, label, empty }) {
  if (!cfg?.card?.number) return <p className="ak-muted small">{empty}</p>;
  const copy = () => {
    navigator.clipboard?.writeText(cfg.card.number.replace(/\s/g, ""));
    toast.success("✓");
  };
  return (
    <div className="ak-cardbox">
      <small>{label}</small>
      <div>
        <b>{cfg.card.number}</b>
        <button type="button" onClick={copy} aria-label="Copy"><Copy size={16} /></button>
      </div>
      <small>{cfg.card.owner}</small>
    </div>
  );
}