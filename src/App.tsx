import { Routes, Route, Navigate } from "react-router-dom";

import Index from "@/pages/Index";
import Login from "@/pages/Login";
import AuthenticatedLayout from "@/pages/AuthenticatedLayout";
import Dashboard from "@/pages/Dashboard";
import MenuPage from "@/pages/Menu";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Orders from "@/pages/Orders";
import OrderDetail from "@/pages/OrderDetail";
import Notifications from "@/pages/Notifications";
import Profile from "@/pages/Profile";
import Qr from "@/pages/Qr";
import Help from "@/pages/Help";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<Login />} />

      <Route element={<AuthenticatedLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:orderId" element={<OrderDetail />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/qr" element={<Qr />} />
        <Route path="/help" element={<Help />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}