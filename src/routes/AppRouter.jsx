import { Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { authRoutes, privateRoute, publicRoute } from ".";
import Loading from "../components/Loading";
import MainLayots from "../layouts/MainLayots";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import AdminLayout from "../pages/admin/AdminLayout";
import {
  AdminBookings, AdminDashboard, AdminOrders, AdminPromos, AdminUsers,
} from "../pages/admin/AdminPages";

const AppRouter = () => (
  <Suspense fallback={<Loading full />}>
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />

      {authRoutes.map((i) => <Route key={i.id} path={i.path} element={i.component} />)}

      <Route element={<MainLayots />}>
        {publicRoute.map((i) => <Route key={i.id} path={i.path} element={i.component} />)}
        <Route element={<ProtectedRoute />}>
          {privateRoute.map((i) => <Route key={i.id} path={i.path} element={i.component} />)}
        </Route>
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="promos" element={<AdminPromos />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  </Suspense>
);

export default AppRouter;
