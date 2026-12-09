import Cookies from "js-cookie";
import { Navigate, Outlet, useOutletContext } from "react-router-dom";

export default function ProtectedRoute() {
  const ctx = useOutletContext();
  if (!Cookies.get("token")) return <Navigate to="/login" replace />;
  return <Outlet context={ctx} />;
}