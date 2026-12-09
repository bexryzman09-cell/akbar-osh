import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";

export default function CodeStep({ email, u, loading, onSubmit, onResend, onBack }) {
  const [code, setCode] = useState("");
  const [left, setLeft] = useState(60);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const resend = async () => {
    if (await onResend()) setLeft(60);
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => { e.preventDefault(); onSubmit(code); }}
    >
      <div className="rounded-xl border border-[#d4a548]/30 bg-[#d4a548]/10 p-3 text-xs leading-relaxed text-[#e6c27a]">
        {u.code_sent.replace("{email}", email)}
        <br />
        {u.code_spam}
      </div>

      <input
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        inputMode="numeric"
        autoFocus
        placeholder="••••••"
        className="w-full rounded-xl border border-white/10 bg-white/5 py-3.5 text-center text-2xl tracking-[0.5em] text-[#fbf3e4] outline-none focus:border-[#d4a548]"
      />

      <button
        type="submit"
        disabled={loading || code.length < 6}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d10d20] py-3.5 text-sm font-bold text-white transition hover:brightness-110 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? <><LoaderCircle size={18} className="animate-spin" /> {u.wait}</> : u.btn_confirm}
      </button>

      <div className="flex items-center justify-between text-xs">
        <button type="button" onClick={onBack} className="text-[#b9afa0] hover:text-white">{u.change}</button>
        <button
          type="button"
          disabled={left > 0}
          onClick={resend}
          className="font-bold text-[#ff5a68] disabled:text-[#b9afa0] disabled:font-normal"
        >
          {left > 0 ? u.resend_in.replace("{s}", left) : u.resend}
        </button>
      </div>
    </form>
  );
}