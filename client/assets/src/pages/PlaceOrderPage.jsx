import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import API from '../api/axios.js';
import { getDemoCart, saveDemoCart, getDemoProducts, saveDemoProducts, getDemoOrders, saveDemoOrders } from '../utils/demoData.js';
import { ShoppingBag, ChevronRight, Truck, CreditCard, Info } from 'lucide-react';

const PlaceOrderPage = ({ onCartChange }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  
  // Delivery address states
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');

  // Load cart data on mount
  useEffect(() => {
    const items = getDemoCart();
    setCartItems(items);

    // If card is empty, reroute to main
    if (items.length === 0) {
      navigate('/');
    }
  }, [navigate]);

  // Calculations
  const itemsSubtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const estimatedShipping = itemsSubtotal > 150 ? 0 : 15;
  const estimatedTax = Math.round(itemsSubtotal * 0.08);
  const finalTotal = itemsSubtotal + estimatedShipping + estimatedTax;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!address || !city || !postalCode || !phone) {
      alert("Please provide shipping details.");
      return;
    }

    try {
      if (user) {
        const orderData = {
          orderItems: cartItems.map(item => ({
            product: item.productId,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            image: item.image,
          })),
          items: cartItems.map(item => ({
            productId: item.productId,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            image: item.image,
          })),
          shippingAddress: {
            address,
            city,
            postalCode,
            phone,
          },
          paymentMethod,
          itemsPrice: itemsSubtotal,
          shippingPrice: estimatedShipping,
          taxPrice: estimatedTax,
          totalPrice: finalTotal,
        };

        // Submit to API
        await API.post('/orders', orderData);

        // Clear backend cart
        try {
          await API.delete('/cart/clear');
        } catch (clearErr) {
          console.warn("Backend cart clear failed or was handled by order submission:", clearErr);
        }
      }

      // 1. Load, update, and persist inventory limits
      const products = getDemoProducts();
      cartItems.forEach((cartItem) => {
        const prodIndex = products.findIndex((p) => p._id === cartItem.productId);
        if (prodIndex !== -1) {
          const currentStock = products[prodIndex].stock || 0;
          const updatedStock = currentStock - cartItem.quantity;
          products[prodIndex].stock = updatedStock < 0 ? 0 : updatedStock;
        }
      });
      saveDemoProducts(products);

      // 2. Clear out cart
      saveDemoCart([]);
      if (onCartChange) onCartChange();

      // 3. Formulate and persist Order details
      const orders = getDemoOrders();
      const newOrder = {
        _id: `ord-${Date.now()}`,
        user: {
          id: user?.id || 'demo-user',
          name: user?.name || 'Anonymous User',
          email: user?.email || 'user@shopez.com',
        },
        items: cartItems,
        shippingAddress: {
          address,
          city,
          postalCode,
          phone,
        },
        paymentMethod,
        itemsPrice: itemsSubtotal,
        shippingPrice: estimatedShipping,
        taxPrice: estimatedTax,
        totalPrice: finalTotal,
        isPaid: paymentMethod === 'Credit Card',
        paidAt: paymentMethod === 'Credit Card' ? new Date().toISOString() : null,
        isDelivered: false,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };

      orders.unshift(newOrder); // Add to the beginning of the list
      saveDemoOrders(orders);

      // 4. Reroute to success history status
      navigate('/my-orders');
    } catch (err) {
      console.error("Order submission has aborted", err);
      alert("Something went wrong placing your order. Please retry.");
    }
  };

  return (
    <div className="font-sans min-h-screen bg-slate-50/50 pb-16 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumbs Breadcrumb Back Button */}
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-405 uppercase tracking-wider mb-6">
          <Link to="/cart" className="text-slate-400 hover:text-indigo-600">Cart</Link>
          <ChevronRight size={12} className="text-slate-300" />
          <span className="text-slate-700">Checkout Delivery</span>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-8">
          Complete Your Order
        </h1>

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Shipping Form Controls (Left column, spanning 7 columns) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Delivery address info block */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
              <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-50 pb-4">
                <Truck size={18} className="text-indigo-600" />
                <span>Shipping Address</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Street Address
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="123 Main St, Apartment 4B"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400 font-sans tracking-tight"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="San Francisco"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    ZIP / Postal Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="94101"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400"
                  />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="(555) 019-2834"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method selection */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
              <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2 border-b border-slate-50 pb-4">
                <CreditCard size={18} className="text-indigo-600" />
                <span>Payment Method</span>
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <label className={`border rounded-2xl p-4 flex flex-col items-center justify-center space-y-2 cursor-pointer transition ${
                  paymentMethod === 'Credit Card'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                    : 'border-slate-250 bg-white text-slate-500 hover:bg-slate-50'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="Credit Card"
                    checked={paymentMethod === 'Credit Card'}
                    onChange={() => setPaymentMethod('Credit Card')}
                    className="sr-only"
                  />
                  <CreditCard size={24} />
                  <span className="text-sm font-bold">Credit Card</span>
                </label>

                <label className={`border rounded-2xl p-4 flex flex-col items-center justify-center space-y-2 cursor-pointer transition ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                    : 'border-slate-250 bg-white text-slate-500 hover:bg-slate-50'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="Cash on Delivery"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={() => setPaymentMethod('Cash on Delivery')}
                    className="sr-only"
                  />
                  <ShoppingBag size={24} />
                  <span className="text-sm font-bold">Cash on Delivery</span>
                </label>
              </div>
            </div>

          </div>

          {/* Cart review recap and summary pricing breakdown (Right column, spanning 5 columns) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Items display */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 select-none">
                Recap Items ({cartItems.length})
              </h3>
              
              <div className="max-h-[220px] overflow-y-auto pr-2 divide-y divide-slate-100">
                {cartItems.map((item) => (
                  <div key={item.productId} className="flex items-center space-x-3 py-3 first:pt-0 last:pb-0">
                    <img
                      src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-slate-50 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0 flex-grow">
                      <span className="text-xs font-bold text-slate-800 block truncate">{item.name}</span>
                      <span className="text-[11px] text-slate-430 font-medium">QTY: {item.quantity} x ${item.price.toLocaleString()}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 shrink-0">
                      ${(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Summary Card */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest select-none">
                Estimated Order Pricing
              </h3>

              <div className="space-y-3.5 text-xs font-semibold text-slate-500">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-slate-800">${itemsSubtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  {estimatedShipping === 0 ? (
                    <span className="text-emerald-600 font-bold uppercase text-[10px] tracking-wide">Free</span>
                  ) : (
                    <span className="text-slate-800">${estimatedShipping}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (8%)</span>
                  <span className="text-slate-800">${estimatedTax.toLocaleString()}</span>
                </div>
              </div>

              {/* Total display border-t */}
              <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-800">Grand Total:</span>
                <span className="text-2xl font-black text-indigo-650 font-sans">
                  ${finalTotal.toLocaleString()}
                </span>
              </div>

              {/* Submit Checkout action */}
              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-slate-900 text-white font-bold py-3.5 px-4 rounded-xl shadow-md uppercase tracking-wider text-xs transition duration-150 cursor-pointer"
              >
                <span>Authorize & Place Order</span>
              </button>

              <div className="bg-slate-50 rounded-xl p-3 flex items-start space-x-2 text-[10px] leading-normal text-slate-400">
                <Info size={14} className="text-indigo-500 shrink-0 mt-0.5" />
                <span>By pressing Authorize, your items inventory limits will automatically be checked and decremented in sample datasets.</span>
              </div>

            </div>

          </div>

        </form>

      </div>
    </div>
  );
};

export default PlaceOrderPage;
