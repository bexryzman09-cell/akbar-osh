import { lazy } from "react";

const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const Forgot = lazy(() => import("../pages/auth/Forgot"));
const HomePages = lazy(() => import("../pages/HomePages"));
const MenuPage = lazy(() => import("../pages/MenuPage"));
const AboutPage = lazy(() => import("../pages/AboutPage"));
const CartPage = lazy(() => import("../pages/CartPage"));
const BookingPage = lazy(() => import("../pages/BookingPage"));
const CheckoutPage = lazy(() => import("../pages/CheckoutPage"));
const SettingsPage = lazy(() => import("../pages/SettingsPage"));

export const authRoutes = [
  { id: 1, path: "/login", component: <Login /> },
  { id: 2, path: "/register", component: <Register /> },
  { id: 3, path: "/forgot", component: <Forgot /> },
];

export const publicRoute = [
  { id: 1, path: "/home", component: <HomePages /> },
  { id: 2, path: "/menu", component: <MenuPage /> },
  { id: 3, path: "/about", component: <AboutPage /> },
  { id: 4, path: "/cart", component: <CartPage /> },
];

// только для вошедших
export const privateRoute = [
  { id: 1, path: "/booking", component: <BookingPage /> },
  { id: 2, path: "/checkout", component: <CheckoutPage /> },
  { id: 3, path: "/settings", component: <SettingsPage /> },
];