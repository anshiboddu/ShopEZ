import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';

// Components
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';

// Pages
import HomePage from './pages/HomePage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import CartPage from './pages/CartPage.jsx';
import PlaceOrderPage from './pages/PlaceOrderPage.jsx';
import MyOrdersPage from './pages/MyOrdersPage.jsx';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminAddProduct from './pages/admin/AdminAddProduct.jsx';
import AdminEditProduct from './pages/admin/AdminEditProduct.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';

// Layout wrapper which injects Navbar and Footer for consistent rendering
const MainLayout = ({ cartRefreshTrigger, onCartChange }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar cartRefreshTrigger={cartRefreshTrigger} />
      <div className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage onCartChange={onCartChange} />} />
          <Route path="/product/:id" element={<ProductDetailPage onCartChange={onCartChange} />} />
          <Route path="/cart" element={<CartPage onCartChange={onCartChange} />} />
          
          {/* User Protected Routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/place-order" element={<PlaceOrderPage onCartChange={onCartChange} />} />
            <Route path="/my-orders" element={<MyOrdersPage />} />
          </Route>

          {/* Admin Protected Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/products/add" element={<AdminAddProduct />} />
            <Route path="/admin/products/edit/:id" element={<AdminEditProduct />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
          </Route>
        </Routes>
      </div>
      <Footer />
    </div>
  );
};

export default function App() {
  // Simple trigger to prompt Navbar Cart item count re-evaluation when adding items
  const [cartRefreshTrigger, setCartRefreshTrigger] = useState(0);

  const handleCartChange = () => {
    setCartRefreshTrigger((prev) => prev + 1);
  };

  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Dedicated Login/Register screens without site Nav/Footer padding heights */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* All other routes inherit Nav & Footer */}
          <Route path="/*" element={
            <MainLayout
              cartRefreshTrigger={cartRefreshTrigger}
              onCartChange={handleCartChange}
            />
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
