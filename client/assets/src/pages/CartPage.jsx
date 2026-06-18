import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import API from '../api/axios.js';
import { getDemoCart, saveDemoCart } from '../utils/demoData.js';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, ArrowLeft } from 'lucide-react';

const CartPage = ({ onCartChange }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  // Load cart data on mount
  const fetchCart = async () => {
    if (user) {
      try {
        const { data } = await API.get('/cart');
        const itemsList = Array.isArray(data) ? data : (data.items || data.products || []);
        const mappedItems = itemsList.map(item => {
          const p = item.product || item.productId || item;
          return {
            productId: p._id || p.id || item.productId,
            name: p.name || item.name || '',
            price: p.price || item.price || 0,
            image: p.image || item.image || '',
            quantity: item.quantity || 1,
            stock: p.stock !== undefined ? p.stock : (item.stock || 10),
          };
        }).filter(Boolean);
        setCartItems(mappedItems);
        saveDemoCart(mappedItems);
        return;
      } catch (err) {
        console.warn("Error fetching cart from API, using local fallback:", err);
      }
    }
    const items = getDemoCart();
    setCartItems(items);
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const handleQtyChange = async (productId, newQuantity, stockLimit) => {
    let q = parseInt(newQuantity, 10);
    if (isNaN(q) || q < 1) q = 1;
    if (q > stockLimit) q = stockLimit;

    if (user) {
      try {
        await API.put(`/cart/${productId}`, { quantity: q });
      } catch (err) {
        console.error("Error updating backend cart item quantity:", err);
      }
    }

    const updated = cartItems.map((item) => {
      if (item.productId === productId) {
        return { ...item, quantity: q };
      }
      return item;
    });

    setCartItems(updated);
    saveDemoCart(updated);
    if (onCartChange) onCartChange();
  };

  const removeItem = async (productId) => {
    if (user) {
      try {
        await API.delete(`/cart/${productId}`);
      } catch (err) {
        console.error("Error deleting backend cart item:", err);
      }
    }

    const filtered = cartItems.filter((item) => item.productId !== productId);
    setCartItems(filtered);
    saveDemoCart(filtered);
    if (onCartChange) onCartChange();
  };

  // Pricing calculations
  const itemsSubtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const estimatedShipping = itemsSubtotal > 150 ? 0 : (itemsSubtotal > 0 ? 15 : 0);
  const estimatedTax = Math.round(itemsSubtotal * 0.08);
  const finalTotal = itemsSubtotal + estimatedShipping + estimatedTax;

  const handleCheckout = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate('/place-order');
    }
  };

  return (
    <div className="font-sans min-h-screen bg-[#fcfaf7] pb-16 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl font-bold font-serif text-[#2d2d23] tracking-tight mb-8">
          Your Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <div className="bg-white border border-[#ece7e1] rounded-[32px] p-12 text-center shadow-sm max-w-2xl mx-auto">
            <div className="bg-[#f5f2ed] text-[#5a5a40] h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#ece7e1]">
              <ShoppingCart size={28} />
            </div>
            <h2 className="text-xl font-bold font-serif text-[#2d2d23] mb-2">Your Cart is Empty</h2>
            <p className="text-sm text-[#7c7c6a] max-w-sm mx-auto leading-relaxed mb-6">
              Looks like you haven't selected any items. Browse our organic home goods or minimalist essentials to start.
            </p>
            <Link
              to="/"
              className="inline-flex items-center space-x-2 bg-[#5a5a40] hover:bg-[#4a4a34] text-white font-semibold px-6 py-2.5 rounded-full transition shadow-md shadow-[#5a5a40]/10"
            >
              <ArrowLeft size={16} />
              <span>Browse Products</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* List of Cart Items (Left Column) */}
            <div className="col-span-1 lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.productId}
                  className="bg-white border border-[#ece7e1] rounded-[24px] p-4 flex items-center shadow-sm space-x-4 hover:shadow-md transition duration-250"
                >
                  {/* Photo representation */}
                  <img
                    src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"}
                    alt={item.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl bg-[#f5f2ed] border border-[#ece7e1] shrink-0"
                    referrerPolicy="no-referrer"
                  />

                  {/* Name and controller row */}
                  <div className="flex-grow min-w-0">
                    <h3 className="text-sm sm:text-base font-bold font-serif text-[#2d2d23] truncate pr-4">
                      {item.name}
                    </h3>
                    <span className="text-xs text-[#5a5a40] font-bold font-serif mb-2 block">
                      ${item.price.toLocaleString()} each
                    </span>

                    {/* Quantity Selector Control */}
                    <div className="flex items-center space-x-3">
                       <div className="flex items-center border border-[#ece7e1] rounded-full overflow-hidden bg-[#f5f2ed] shadow-inner">
                        <button
                          onClick={() => handleQtyChange(item.productId, item.quantity - 1, item.stock)}
                          className="px-2.5 py-1 text-[#7c7c6a] hover:bg-[#ecebe4] hover:text-[#5a5a40] transition"
                        >
                          <Minus size={10} />
                        </button>
                        <span className="px-3 text-xs font-bold text-[#5a5a40]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQtyChange(item.productId, item.quantity + 1, item.stock)}
                          className="px-2.5 py-1 text-[#7c7c6a] hover:bg-[#ecebe4] hover:text-[#5a5a40] transition"
                        >
                          <Plus size={10} />
                        </button>
                      </div>

                      <span className="text-[11px] text-[#7c7c6a] font-medium">
                        Limit: {item.stock} items
                      </span>
                    </div>
                  </div>

                  {/* Total price and Trash trash bin column */}
                  <div className="flex flex-col items-end justify-between self-stretch shrink-0">
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="text-[#9a9a8c] hover:text-red-650 p-2 rounded-full hover:bg-red-50/50 transition cursor-pointer"
                      title="Remove Item"
                    >
                      <Trash2 size={15} />
                    </button>
                    <span className="text-sm sm:text-base font-bold text-[#5a5a40] font-serif mt-auto">
                      ${(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>

                </div>
              ))}
            </div>

            {/* Shopping Cart Summary Card (Right Column) */}
            <div className="bg-white border border-[#ece7e1] rounded-[32px] p-6 shadow-sm space-y-6">
              <h3 className="text-lg font-bold font-serif text-[#2d2d23] border-b border-[#ece7e1] pb-4">
                Order Summary
              </h3>

              <div className="space-y-3.5 text-sm font-medium text-[#7c7c6a]">
                <div className="flex justify-between">
                  <span>Subtotal Items</span>
                  <span className="text-[#2d2d23] font-semibold">${itemsSubtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Shipping</span>
                  {estimatedShipping === 0 ? (
                    <span className="text-emerald-700 font-bold uppercase tracking-wider text-[10px]">Free Shipping</span>
                  ) : (
                    <span className="text-[#2d2d23] font-semibold">${estimatedShipping}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span>Sales Tax (8%)</span>
                  <span className="text-[#2d2d23] font-semibold">${estimatedTax.toLocaleString()}</span>
                </div>
                {itemsSubtotal < 150 && (
                  <div className="bg-[#f5f2ed] border border-[#ece7e1] p-3 rounded-[18px] text-center text-xs text-[#5a5a40] leading-normal font-sans">
                    💡 Spend <strong className="font-bold">${(150 - itemsSubtotal).toLocaleString()}</strong> more to unlock absolute <strong>FREE SHIPPING</strong>!
                  </div>
                )}
              </div>

              {/* Grand Total display border-t */}
              <div className="border-t border-[#ece7e1] pt-5 flex justify-between items-baseline">
                <span className="text-base font-bold font-serif text-[#2d2d23]">Total Due:</span>
                <span className="text-2xl font-bold text-[#5a5a40] font-serif">
                  ${finalTotal.toLocaleString()}
                </span>
              </div>

              {/* Checkout actions */}
              <button
                onClick={handleCheckout}
                className="w-full flex items-center justify-center space-x-2 bg-[#d4a373] hover:bg-[#c39462] text-white font-bold py-3.5 px-4 rounded-full shadow-lg shadow-[#d4a373]/25 uppercase tracking-wider text-[11px] transition duration-150 cursor-pointer"
              >
                <span>{user ? 'Proceed to Checkout' : 'Login to Checkout'}</span>
                <ArrowRight size={14} />
              </button>

              <div className="text-center">
                <Link to="/" className="text-xs font-semibold text-[#5a5a40] hover:text-[#2d2d23] transition flex items-center justify-center space-x-1">
                  <ArrowLeft size={12} />
                  <span>Continue Browsing catalogs</span>
                </Link>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default CartPage;
