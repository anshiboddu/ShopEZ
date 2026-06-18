import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { ShoppingCart, LogOut, LayoutDashboard, Menu, X, User, ShoppingBag } from 'lucide-react';
import API from '../api/axios.js';
import { getDemoCart } from '../utils/demoData.js';

const Navbar = ({ cartRefreshTrigger }) => {
  const { user, logout, isDemoMode } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const navigate = useNavigate();

  // Load and calculate absolute cart item count
  useEffect(() => {
    const fetchCartCount = async () => {
      if (user) {
        try {
          const { data } = await API.get('/cart');
          const items = Array.isArray(data) ? data : (data.items || data.products || []);
          const count = items.reduce((acc, item) => acc + (item.quantity || 0), 0);
          setCartCount(count);
          return;
        } catch (err) {
          console.warn("API cart count call failed in Navbar, using local cart:", err);
        }
      }
      const cart = getDemoCart();
      const count = cart.reduce((acc, item) => acc + item.quantity, 0);
      setCartCount(count);
    };
    fetchCartCount();
  }, [cartRefreshTrigger, user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { label: 'Home', path: '/' },
  ];

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-[#ece7e1] sticky top-0 z-40 font-sans shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* Logo Brand Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-[#5a5a40] text-white p-2.5 rounded-xl flex items-center justify-center shadow-md">
                <ShoppingBag size={18} className="stroke-[2.5]" />
              </div>
              <span className="text-2xl font-serif font-bold tracking-tight text-[#5a5a40]">
                ShopEZ
              </span>
            </Link>
          </div>

          {/* Desktop Right items */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-[#7c7c6a] hover:text-[#5a5a40] font-medium transition duration-150">
              Home
            </Link>

            {user ? (
              <>
                {user.role === 'admin' ? (
                  <Link
                    to="/admin"
                    className="flex items-center space-x-1.5 text-[#5a5a40] bg-[#f5f2ed] hover:bg-[#ecebe4] px-3.5 py-1.5 rounded-xl border border-[#ece7e1] font-semibold transition"
                  >
                    <LayoutDashboard size={16} className="text-[#5a5a40]" />
                    <span>Admin Panel</span>
                  </Link>
                ) : (
                  <Link
                    to="/my-orders"
                    className="text-[#7c7c6a] hover:text-[#5a5a40] font-medium transition duration-150"
                  >
                    My Orders
                  </Link>
                )}

                {/* Cart Badge Trigger */}
                <Link to="/cart" className="relative p-2 text-[#5a5a40] hover:text-[#d4a373] transition">
                  <ShoppingCart size={22} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#d4a373] text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center shadow-md border-2 border-white">
                      {cartCount}
                    </span>
                  )}
                </Link>

                {/* Profile dropdown/info */}
                <div className="flex items-center space-x-3 pl-4 border-l border-[#ece7e1]">
                  <div className="flex flex-col text-right">
                    <span className="text-sm font-semibold text-[#2d2d23] leading-3">{user.name}</span>
                    <span className="text-[10px] font-mono tracking-wider uppercase text-[#7c7c6a] font-bold">
                      {user.role}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Log Out"
                    className="p-2 text-[#7c7c6a] hover:text-red-500 transition rounded-xl hover:bg-[#f5f2ed]"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3.5 pl-4">
                <Link
                  to="/login"
                  className="text-[#7c7c6a] hover:text-[#5a5a40] font-medium px-3 py-1.5 rounded-xl transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="bg-[#5a5a40] text-write hover:bg-[#4a4a34] text-white font-medium px-5 py-2 rounded-full transition shadow-md shadow-[#5a5a40]/10"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Right layout buttons */}
          <div className="md:hidden flex items-center space-x-3">
            {user && (
              <Link to="/cart" className="relative p-2 text-[#5a5a40] hover:text-[#d4a373] transition">
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#d4a373] text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-[#5a5a40] hover:text-[#d4a373] p-2 rounded-xl hover:bg-[#f5f2ed] transition"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className="md:hidden border-t border-[#ece7e1] bg-[#fcfaf7] px-4 pt-2 pb-4 space-y-2 animate-fade-in shadow-inner">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-[#434338] hover:bg-[#f5f2ed] hover:text-[#5a5a40]"
          >
            Home
          </Link>

          {user ? (
            <>
              {user.role === 'admin' ? (
                <Link
                  to="/admin"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl text-base font-semibold text-[#2d2d23] bg-[#f5f2ed] hover:bg-[#ecebe4] border border-[#ece7e1]"
                >
                  <LayoutDashboard size={18} />
                  <span>Admin Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/my-orders"
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-[#434338] hover:bg-[#f5f2ed] hover:text-[#5a5a40]"
                >
                  My Orders
                </Link>
              )}
              
              <div className="pt-4 pb-2 border-t border-[#ece7e1] flex items-center justify-between px-3">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-[#2d2d23]">{user.name}</span>
                  <span className="text-xs text-[#7c7c6a] capitalize">{user.role} role</span>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center space-x-1.5 text-red-650 hover:bg-red-50/70 px-3 py-1.5 rounded-xl text-sm font-medium transition"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="pt-4 border-t border-[#ece7e1] flex flex-col space-y-2 px-3">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-2 text-[#434338] font-medium hover:bg-[#f5f2ed] rounded-xl"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-2 bg-[#5a5a40] text-white font-medium hover:bg-[#4a4a34] rounded-full shadow-md shadow-[#5a5a40]/10"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
