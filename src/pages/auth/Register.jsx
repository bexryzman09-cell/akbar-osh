import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AtSign, LoaderCircle, Lock, Mail, Phone, User } from "lucide-react";
import AuthShell from "../../components/AuthShell";
import AuthInput from "../../components/ui/AuthInput";
import CodeStep from "../../components/CodeStep";
import useT from "../../hooks/useT";
import { UI } from "../../db/ui";
import { api, session } from "../../lib/api";
import { formatPhone } from "../../utils/phone";
import { trErr } from "../../utils/errors";
export default function Register() {
  const { lang, setLang } = useT();
  const u = UI[lang].auth;
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", username: "", phone: "+998 ", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);

  const tx = {
    ph: lang === "uz" ? "Login (lotin harflari, raqamlar)" : "Логин (латиница, цифры, _ .)",
    err: lang === "uz" ? "3–20 belgi: a-z, 0-9, _ yoki ." : "3–20 символов: a-z, 0-9, _ или .",
  };
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const first = () => api("/auth/register", { method: "POST", body: form });

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (form.name.trim().length < 3) e.name = u.e_name;
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(form.username.trim())) e.username = tx.err;
    if (form.phone.replace(/\D/g, "").length < 12) e.phone = u.e_phone;
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = u.e_email;
    if (form.password.length < 6) e.password = u.e_pass;
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await first();
      setStep(1);
    } catch (err) {
      toast.error(trErr(err.message, lang));
    } finally {
      setLoading(false);
    }
  };

  const verify = async (code) => {
    setLoading(true);
    try {
      const d = await api("/auth/register/verify", { method: "POST", body: { email: form.email, code } });
      session.save(d.token, d.user, true);
      toast.success(u.ok_reg);
      navigate(d.user.role === "admin" ? "/admin" : "/home");
    } catch (err) {
      toast.error(trErr(err.message, lang));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    try { await first(); return true; } catch (err) { toast.error(trErr(err.message, lang)); return false; }
  };

  return (
    <AuthShell
      title={step ? u.code_title : u.reg_title}
      subtitle={step ? u.code_sub : u.reg_sub}
      lang={lang}
      setLang={setLang}
      backLabel={u.back}
    >
      {step ? (
        <CodeStep email={form.email} u={u} loading={loading} onSubmit={verify} onResend={resend} onBack={() => setStep(0)} />
      ) : (
        <>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <AuthInput icon={User} name="name" placeholder={u.ph_name} value={form.name} onChange={(e) => set("name", e.target.value)} error={errors.name} autoComplete="name" />
            <AuthInput icon={AtSign} name="username" placeholder={tx.ph} value={form.username} onChange={(e) => set("username", e.target.value.replace(/[^a-zA-Z0-9_.]/g, "").slice(0, 20))} error={errors.username} autoComplete="username" autoCapitalize="none" />
            <AuthInput icon={Phone} name="phone" placeholder={u.ph_phone} value={form.phone} onChange={(e) => set("phone", formatPhone(e.target.value))} error={errors.phone} inputMode="tel" autoComplete="tel" />
            <AuthInput icon={Mail} type="email" name="email" placeholder={u.ph_email} value={form.email} onChange={(e) => set("email", e.target.value)} error={errors.email} autoComplete="email" />
            <AuthInput icon={Lock} type="password" name="password" placeholder={u.ph_pass} value={form.password} onChange={(e) => set("password", e.target.value)} error={errors.password} autoComplete="new-password" />

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d10d20] py-3.5 text-sm font-bold text-white transition hover:brightness-110 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? <><LoaderCircle size={18} className="animate-spin" /> {u.wait}</> : u.btn_reg}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#b9afa0]">
            {u.have_acc} <Link to="/login" className="font-bold text-[#ff5a68] hover:underline">{u.btn_login}</Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}