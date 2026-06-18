import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios.js';
import { getDemoOrders, saveDemoOrders } from '../../utils/demoData.js';
import { ClipboardList, ArrowLeft, CheckCircle2, Clock, Truck, ShieldAlert } from 'lucide-react';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders');
        const normalized = data.map(order => ({
          ...order,
          items: order.orderItems || order.items || [],
        }));
        setOrders(normalized);
      } catch (err) {
        console.warn("API list orders failed, using fallback:", err);
        const list = getDemoOrders();
        setOrders(list);
      }
    };
    fetchOrders();
  }, []);

  const handleMarkAsPaid = async (orderId) => {
    try {
      await API.put(`/orders/${orderId}`, { isPaid: true, paidAt: new Date().toISOString() });
    } catch (err) {
      console.error("API update order paid state failed:", err);
    }

    const updated = orders.map((ord) => {
      if ((ord._id || ord.id) === orderId) {
        return {
          ...ord,
          isPaid: true,
          paidAt: new Date().toISOString(),
        };
      }
      return ord;
    });

    setOrders(updated);
    saveDemoOrders(updated);
  };

  const handleMarkAsDelivered = async (orderId) => {
    try {
      await API.put(`/orders/${orderId}`, { isDelivered: true, status: 'Delivered', deliveredAt: new Date().toISOString() });
    } catch (err) {
      console.error("API update order delivery state failed:", err);
    }

    const updated = orders.map((ord) => {
      if ((ord._id || ord.id) === orderId) {
        return {
          ...ord,
          isDelivered: true,
          status: 'Delivered',
          deliveredAt: new Date().toISOString(),
        };
      }
      return ord;
    });

    setOrders(updated);
    saveDemoOrders(updated);
  };

  const handleDeleteOrder = (orderId) => {
    if (window.confirm("Are you sure you want to permanently delete this order record from the dashboard?")) {
      const updated = orders.filter((ord) => (ord._id !== orderId && ord.id !== orderId));
      setOrders(updated);
      saveDemoOrders(updated);
    }
  };

  return (
    <div className="font-sans min-h-screen bg-slate-50/50 pb-16 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/admin"
            className="inline-flex items-center space-x-1.5 text-slate-500 hover:text-indigo-650 font-medium text-sm transition"
          >
            <ArrowLeft size={16} />
            <span>Back to Admin Dashboard</span>
          </Link>
        </div>

        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-slate-200/50">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2.5">
              <ClipboardList size={26} className="text-indigo-600" />
              <span>Checkout Order Management</span>
            </h1>
            <p className="text-slate-400 font-light text-sm mt-1">
              Process incoming consumer transactions, verify payments, and trigger delivery updates
            </p>
          </div>
        </div>

        {/* Orders Table Container */}
        <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
          {orders.length === 0 ? (
            <div className="text-center py-16 text-slate-400 font-medium font-sans">
              No orders have been recorded in the platform database yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150 text-xs font-bold text-slate-500 uppercase tracking-wider select-none">
                    <th className="py-4 px-6">Transaction ID</th>
                    <th className="py-4 px-6">Buyer Details</th>
                    <th className="py-4 px-6">Date Placed</th>
                    <th className="py-4 px-6 text-right">Revenue</th>
                    <th className="py-4 px-6 text-center">Payment</th>
                    <th className="py-4 px-6 text-center">Fulfillment</th>
                    <th className="py-4 px-6 text-center">Action Manager</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {orders.map((ord) => {
                    const orderId = ord._id || ord.id;
                    return (
                      <tr key={orderId} className="hover:bg-slate-50/50 transition">
                        
                        {/* ID SKU */}
                        <td className="py-4 px-6">
                          <span className="text-xs font-mono font-bold text-slate-500 uppercase bg-slate-100 border border-slate-200/40 px-2 py-0.5 rounded-md select-all">
                            {orderId}
                          </span>
                        </td>

                        {/* Buyer */}
                        <td className="py-4 px-6">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-850 leading-tight block">{ord.user?.name || 'Anonymous'}</span>
                            <span className="text-xs font-light text-slate-450 mt-0.5 block">{ord.user?.email || ''}</span>
                            <span className="text-[10px] text-slate-400 font-light italic mt-1 block">
                              Address: {ord.shippingAddress?.address}, {ord.shippingAddress?.city} ({ord.shippingAddress?.postalCode})
                            </span>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="py-4 px-6 text-slate-500 whitespace-nowrap">
                          {new Date(ord.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>

                        {/* Total Revenue */}
                        <td className="py-4 px-6 text-right font-extrabold text-slate-800">${ord.totalPrice.toLocaleString()}</td>

                        {/* Payment Status Badging */}
                        <td className="py-4 px-6 text-center">
                          {ord.isPaid ? (
                            <span className="inline-flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                              Paid ({ord.paymentMethod})
                            </span>
                          ) : (
                            <div className="flex flex-col items-center space-y-1">
                              <span className="inline-flex items-center text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                                Unpaid (COD)
                              </span>
                              <button
                                onClick={() => handleMarkAsPaid(orderId)}
                                className="text-[10px] font-bold text-indigo-600 hover:text-indigo-850 hover:underline transition cursor-pointer"
                              >
                                Mark as Paid
                              </button>
                            </div>
                          )}
                        </td>

                        {/* Delivery Status Badging */}
                        <td className="py-4 px-6 text-center">
                          {ord.isDelivered ? (
                            <span className="inline-flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                              Delivered
                            </span>
                          ) : (
                            <div className="flex flex-col items-center space-y-1">
                              <span className="inline-flex items-center text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100 border-dashed animate-pulse">
                                Pending Dispatch
                              </span>
                              <button
                                onClick={() => handleMarkAsDelivered(orderId)}
                                className="text-[10px] font-bold text-indigo-600 hover:text-indigo-850 hover:underline transition cursor-pointer"
                              >
                                Dispatch Order
                              </button>
                            </div>
                          )}
                        </td>

                        {/* Action controller button deletion of record */}
                        <td className="py-4 px-6 text-center">
                          <button
                            onClick={() => handleDeleteOrder(orderId)}
                            className="text-xs font-bold text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 border border-transparent hover:border-red-100/50 rounded-xl transition cursor-pointer"
                          >
                            Delete Record
                          </button>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminOrders;
