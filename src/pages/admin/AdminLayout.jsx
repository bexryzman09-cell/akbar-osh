import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { CalendarCheck, Home, LayoutDashboard, LogOut, Percent, ShoppingBag, Users } from "lucide-react";
import ThemeLang from "../../components/ThemeLang";
import useT from "../../hooks/useT";
import { session } from "../../lib/api";

const L = {
  ru: { home: "Главная", orders: "Заказы", bookings: "Столики", users: "Пользователи", promos: "Акции", site: "На сайт", out: "Выход", hi: "Добро пожаловать" },
  uz: { home: "Bosh sahifa", orders: "Buyurtmalar", bookings: "Stollar", users: "Foydalanuvchilar", promos: "Aksiyalar", site: "Saytga", out: "Chiqish", hi: "Xush kelibsiz" },
};

const ITEMS = [
  { to: "/admin", k: "home", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", k: "orders", icon: ShoppingBag },
  { to: "/admin/bookings", k: "bookings", icon: CalendarCheck },
  { to: "/admin/users", k: "users", icon: Users },
  { to: "/admin/promos", k: "promos", icon: Percent },
];

const link = ({ isActive }) =>
  `flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
    isActive ? "bg-[#d10d20] text-white" : "text-[#b9afa0] hover:bg-white/5 hover:text-white"
  }`;

export default function AdminLayout() {
  const navigate = useNavigate();
  const { lang, setLang } = useT();
  const s = L[lang] || L.ru;
  const user = session.user();
  const logout = () => { session.clear(); navigate("/login"); };

  return (
    <div className="flex min-h-screen bg-[#0a0809] text-[#fbf3e4]">
      <aside className="hidden w-60 shrink-0 flex-col gap-1 border-r border-white/10 bg-[#120e0f] p-5 md:flex">
        <div className="mb-6 text-xl font-bold" style={{ fontFamily: "'PT Serif', serif" }}>
          AKBAR OSH
          <div className="text-[9px] font-semibold tracking-[0.3em] text-[#d4a548]">ADMIN PANEL</div>
        </div>
        {ITEMS.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end} className={link}><i.icon size={17} /> {s[i.k]}</NavLink>
        ))}
        <div className="mt-auto flex flex-col gap-1">
          <NavLink to="/home" className={link}><Home size={17} /> {s.site}</NavLink>
          <button onClick={logout} className={link({ isActive: false }) + " w-full"}><LogOut size={17} /> {s.out}</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-8 md:py-4">
          <div className="min-w-0 truncate font-bold">{s.hi}, {user?.name}! 👑</div>
          <div className="flex shrink-0 items-center gap-3">
            <ThemeLang lang={lang} setLang={setLang} />
            <div className="flex items-center gap-4 text-xs text-[#b9afa0] md:hidden">
              <NavLink to="/home" className="hover:text-white">{s.site}</NavLink>
              <button onClick={logout} className="hover:text-white">{s.out}</button>
            </div>
          </div>
        </header>

        <nav className="flex gap-2 overflow-x-auto border-b border-white/10 px-4 py-3 md:hidden">
          {ITEMS.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={link}>{s[i.k]}</NavLink>
          ))}
        </nav>

        <main className="p-4 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
