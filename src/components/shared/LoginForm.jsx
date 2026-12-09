import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { LoaderCircle, Lock, User } from "lucide-react";
import AuthShell from "../../components/AuthShell";
import AuthInput from "../../components/ui/AuthInput";
import useT from "../../hooks/useT";
import { UI } from "../../db/ui";
import { loginRequest } from "../../func/authApi";

export default function Login() {
  const { lang, setLang } = useT();
  const u = UI[lang].auth;
  const navigate = useNavigate();
  const [form, setForm] = useState({ login: "", password: "", remember: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (form.login.trim().length < 3) e.login = u.e_login;
    if (form.password.length < 6) e.password = u.e_pass;
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const data = await loginRequest({ login: form.login, password: form.password });
      Cookies.set("token", data.token, form.remember ? { expires: 30 } : undefined);
      toast.success(u.ok_login);
      navigate("/home");
    } catch (err) {
      toast.error(err.message === "error" ? u.err : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title={u.login_title} subtitle={u.login_sub} lang={lang} setLang={setLang} backLabel={u.back}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <AuthInput icon={User} name="login" placeholder={u.ph_login} value={form.login} onChange={onChange} error={errors.login} autoComplete="username" />
        <AuthInput icon={Lock} type="password" name="password" placeholder={u.ph_pass} value={form.password} onChange={onChange} error={errors.password} autoComplete="current-password" />

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-[#b9afa0]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#d10d20]"
              checked={form.remember}
              onChange={(e) => setForm((f) => ({ ...f, remember: e.target.checked }))}
            />
            {u.remember}
          </label>
          <a href="#" className="text-[#ff5a68] hover:underline">{u.forgot}</a>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d10d20] py-3.5 text-sm font-bold text-white transition hover:brightness-110 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? <><LoaderCircle size={18} className="animate-spin" /> {u.wait}</> : u.btn_login}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#b9afa0]">
        {u.no_acc} <Link to="/register" className="font-bold text-[#ff5a68] hover:underline">{u.btn_reg}</Link>
      </p>
    </AuthShell>
  );
}   