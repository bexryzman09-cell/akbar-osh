import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { LoaderCircle, Lock, Phone, User } from "lucide-react";
import AuthShell from "../../components/AuthShell";
import AuthInput from "../../components/ui/AuthInput";
import useT from "../../hooks/useT";
import { UI } from "../../db/ui";
import { registerRequest } from "../../func/authApi";
import { formatPhone } from "../../utils/phone";

export default function Register() {
  const { lang, setLang } = useT();
  const u = UI[lang].auth;
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "+998 ", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (form.name.trim().length < 3) e.name = u.e_name;
    if (form.phone.replace(/\D/g, "").length < 12) e.phone = u.e_phone;
    if (form.password.length < 6) e.password = u.e_pass;
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const data = await registerRequest(form);
      Cookies.set("token", data.token, { expires: 7 });
      toast.success(u.ok_reg);
      navigate("/home");
    } catch (err) {
      toast.error(err.message === "error" ? u.err : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title={u.reg_title} subtitle={u.reg_sub} lang={lang} setLang={setLang} backLabel={u.back}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <AuthInput icon={User} name="name" placeholder={u.ph_name} value={form.name} onChange={(e) => set("name", e.target.value)} error={errors.name} autoComplete="name" />
        <AuthInput icon={Phone} name="phone" placeholder={u.ph_phone} value={form.phone} onChange={(e) => set("phone", formatPhone(e.target.value))} error={errors.phone} inputMode="tel" autoComplete="tel" />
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
    </AuthShell>
  );
}