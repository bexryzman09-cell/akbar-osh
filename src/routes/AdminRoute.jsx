import Cookies from "js-cookie";
import { Navigate, Outlet } from "react-router-dom";
import { session } from "../lib/api";

export default function AdminRoute() {
  const ok = Cookies.get("token") && session.user()?.role === "admin";
  return ok ? <Outlet /> : <Navigate to="/login" replace />;
}