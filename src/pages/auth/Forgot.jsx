import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { KeyRound, LoaderCircle, Lock, Mail } from "lucide-react";
import AuthShell from "../../components/AuthShell";
import AuthInput from "../../components/ui/AuthInput";
import useT from "../../hooks/useT";
import { UI } from "../../db/ui";
import { api } from "../../lib/api";
import { trErr } from "../../utils/errors";
export default function Forgot() {
  const { lang, setLang } = useT();
  const u = UI[lang].auth;
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const run = async (fn) => {
    setLoading(true);
    try { await fn(); } catch (err) { toast.error(trErr(err.message, lang)); } finally { setLoading(false); }
  };

  const send = (ev) => {
    ev.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error(u.e_email);
    run(async () => {
      await api("/auth/forgot", { method: "POST", body: { email } });
      setStep(1);
    });
  };

  const reset = (ev) => {
    ev.preventDefault();
    if (code.length < 6) return toast.error(u.e_code);
    if (password.length < 6) return toast.error(u.e_pass);
    run(async () => {
      await api("/auth/reset", { method: "POST", body: { email, code, password } });
      toast.success(u.reset_ok);
      navigate("/login");
    });
  };

  const btn = "flex w-full items-center justify-center gap-2 rounded-xl bg-[#d10d20] py-3.5 text-sm font-bold text-white transition hover:brightness-110 active:scale-[.98] disabled:opacity-70";

  return (
    <AuthShell title={u.forgot_title} subtitle={u.forgot_sub} lang={lang} setLang={setLang} backLabel={u.back}>
      {step === 0 ? (
        <form onSubmit={send} className="space-y-4" noValidate>
          <AuthInput icon={Mail} type="email" placeholder={u.ph_email} value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" disabled={loading} className={btn}>
            {loading ? <LoaderCircle size={18} className="animate-spin" /> : u.btn_send}
          </button>
        </form>
      ) : (
        <form onSubmit={reset} className="space-y-4" noValidate>
          <div className="rounded-xl border border-[#d4a548]/30 bg-[#d4a548]/10 p-3 text-xs leading-relaxed text-[#e6c27a]">
            {u.code_sent.replace("{email}", email)}<br />{u.code_spam}
          </div>
          <AuthInput icon={KeyRound} inputMode="numeric" placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} />
          <AuthInput icon={Lock} type="password" placeholder={u.ph_new_pass} value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" disabled={loading} className={btn}>
            {loading ? <LoaderCircle size={18} className="animate-spin" /> : u.btn_reset}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-xs">
        <Link to="/login" className="font-bold text-[#ff5a68] hover:underline">{u.back_login}</Link>
      </p>
    </AuthShell>
  );
}