import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import API from '../api/axios.js';
import { getDemoOrders } from '../utils/demoData.js';
import { ShoppingBag, ArrowLeft, Calendar, FileText, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

const MyOrdersPage = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const { data } = await API.get('/orders/myorders');
        const normalized = data.map(order => ({
          ...order,
          items: order.orderItems || order.items || [],
        }));
        setOrders(normalized);
      } catch (err) {
        console.warn("API orders call failed, falling back to local storage:", err);
        const allOrders = getDemoOrders();
        const userEmail = user?.email || 'user@shopez.com';
        const userOrders = allOrders.filter((order) => order.user.email.toLowerCase() === userEmail.toLowerCase());
        setOrders(userOrders);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  return (
    <div className="font-sans min-h-screen bg-slate-50/50 pb-16 pt-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-8">
          My Order History
        </h1>

        {loading ? (
          <div className="text-center py-12">Retrieving orders...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center shadow-sm max-w-xl mx-auto">
            <div className="bg-indigo-50 text-indigo-600 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">No Orders Found</h2>
            <p className="text-sm text-slate-400 max-w-xs mx-auto leading-relaxed mb-6">
              You haven't bought anything from the marketplace yet. Browse products and place your first order!
            </p>
            <Link
              to="/"
              className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition shadow shadow-indigo-600/20"
            >
              <ArrowLeft size={16} />
              <span>Browse Products</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition duration-200"
              >
                {/* Order Top Banner */}
                <div className="bg-slate-50/75 border-b border-slate-100 p-5 flex flex-wrap items-center justify-between gap-4">
                  
                  <div className="flex items-center space-x-5">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase block mb-0.5">Order ID</span>
                      <span className="text-xs font-mono font-bold text-indigo-600 uppercase bg-indigo-50 border border-indigo-100/50 px-2.5 py-1 rounded-lg">
                        {order._id}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase block mb-1 flex items-center">
                        <Calendar size={10} className="mr-0.5" /> Date Placed
                      </span>
                      <span className="text-xs font-semibold text-slate-700">
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase block mb-0.5">Order Total</span>
                    <span className="text-base font-black text-slate-800">${order.totalPrice.toLocaleString()}</span>
                  </div>

                </div>

                {/* Items & details content */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Items List (Left Column, spans 2) */}
                  <div className="md:col-span-2 space-y-3.5 pr-0 md:pr-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1 mb-2">
                      <FileText size={14} className="text-slate-400" />
                      <span>Items List</span>
                    </h4>
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex items-center space-x-3.5">
                        <img
                          src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                          alt={item.name}
                          className="w-11 h-11 object-cover rounded-xl bg-slate-50 border border-slate-100 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 flex-grow">
                          <span className="text-xs font-semibold text-slate-800 block truncate">{item.name}</span>
                          <span className="text-[11px] text-slate-400">
                            QTY: {item.quantity} x ${item.price.toLocaleString()}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-700">
                          ${(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery and Payment Status (Right Column, spans 1) */}
                  <div className="md:col-span-1 bg-slate-50/50 border border-slate-100 rounded-2xl p-4.5 space-y-4">
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-405 uppercase tracking-wider mb-2">Payment Status</h4>
                      {order.isPaid ? (
                        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                          <CheckCircle2 size={13} className="text-emerald-500" />
                          <span>Paid ({order.paymentMethod})</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                          <Clock size={13} className="text-amber-500" />
                          <span>COD (Cash on Delivery)</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-[10px] font-bold text-slate-405 uppercase tracking-wider mb-2">Shipping Status</h4>
                      {order.isDelivered ? (
                        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                          <CheckCircle2 size={13} className="text-emerald-500" />
                          <span>Completed Deliveries</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100 border-dashed animate-pulse">
                          <AlertCircle size={13} className="text-indigo-500" />
                          <span>Delivery: {order.status}</span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default MyOrdersPage;
