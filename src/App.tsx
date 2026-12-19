import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { Layout } from './components/Layout';
import { AdminLayout } from './components/AdminLayout';
import { PrivateRoute } from './routes/PrivateRoute';
import { AdminRoute } from './routes/AdminRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Home } from './pages/Home';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { PaymentFrame } from './pages/PaymentFrame';
import { Terms } from './pages/Terms';
import { Guide } from './pages/Guide';
import { LabPage } from './pages/lab/LabPage';
import { LabFrame } from './pages/lab/LabFrame';
import { LabPopup } from './pages/lab/LabPopup';
import { ToastHost } from './components/ToastHost';
import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminProducts } from './pages/admin/Products';
import { AdminUsers } from './pages/admin/AdminUsersPage';
import { AdminOrders } from './pages/admin/AdminOrdersPage';

// The guide was first published under its Indonesian name; keep that address working
function OldGuideAddress() {
  const { hash } = useLocation();
  return <Navigate to={{ pathname: '/guide', hash }} replace />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Shown inside an iframe on the checkout page, so it has no header or footer */}
          <Route path="/pay" element={<PaymentFrame />} />
          {/* Also shown inside frames and a new window of the Lab, without header or footer */}
          <Route path="/lab/frame/:level" element={<LabFrame />} />
          <Route path="/lab/popup" element={<LabPopup />} />

          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/lab" element={<LabPage />} />
            <Route path="/panduan" element={<OldGuideAddress />} />

            <Route element={<PrivateRoute />}>
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:id" element={<OrderDetailPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/products" element={<AdminProducts />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/orders" element={<AdminOrders />} />
            </Route>
          </Route>
        </Routes>
        <ToastHost />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
