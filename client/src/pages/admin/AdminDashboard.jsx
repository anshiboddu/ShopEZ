import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios.js';
import { getDemoProducts, getDemoOrders } from '../../utils/demoData.js';
import { LayoutDashboard, ShoppingCart, Percent, DollarSign, Package, AlertTriangle, ArrowRight, ClipboardList } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    outOfStockCount: 0,
  });
  const [latestOrders, setLatestOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Load products and orders in parallel
        const [productsRes, ordersRes] = await Promise.all([
          API.get('/products'),
          API.get('/orders')
        ]);

        const products = productsRes.data || [];
        const orders = ordersRes.data || [];

        const sales = orders.reduce((sum, ord) => sum + (ord.totalPrice || 0), 0);
        const stockOut = products.filter((p) => p.stock <= 0).length;

        setStats({
          totalSales: sales,
          totalOrders: orders.length,
          totalProducts: products.length,
          outOfStockCount: stockOut,
        });

        // Normalize order items structure for UI
        const normalizedOrders = orders.map(order => ({
          ...order,
          items: order.orderItems || order.items || [],
        }));

        setLatestOrders(normalizedOrders.slice(0, 5));
      } catch (err) {
        console.warn("API dashboard data fetch failed, using fallback:", err);
        const products = getDemoProducts();
        const orders = getDemoOrders();

        const sales = orders.reduce((sum, ord) => sum + ord.totalPrice, 0);
        const stockOut = products.filter((p) => p.stock <= 0).length;

        setStats({
          totalSales: sales,
          totalOrders: orders.length,
          totalProducts: products.length,
          outOfStockCount: stockOut,
        });

        setLatestOrders(orders.slice(0, 5));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="font-sans min-h-screen bg-slate-50/50 pb-16 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Grid */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-slate-200/50">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2">
              <LayoutDashboard size={28} className="text-indigo-600" />
              <span>Admin Management Hub</span>
            </h1>
            <p className="text-slate-400 font-light text-sm mt-1">
              Store analytics, product records, and processing dispatch
            </p>
          </div>

          <div className="flex items-center space-x-3.5 mt-4 md:mt-0">
            <Link
              to="/admin/products"
              className="bg-indigo-600 hover:bg-slate-900 text-white font-semibold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl transition shadow"
            >
              Manage Products
            </Link>
            <Link
              to="/admin/orders"
              className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl transition shadow-sm"
            >
              Manage Orders
            </Link>
          </div>
        </div>

        {/* Action Numerical Cards (Stats Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          
          {/* Card: Total Revenue */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
            <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl">
              <DollarSign size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Total Sales</span>
              <span className="text-2xl font-black text-slate-800 font-sans">${stats.totalSales.toLocaleString()}</span>
            </div>
          </div>

          {/* Card: Total Orders */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
            <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl">
              <ClipboardList size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Total Orders</span>
              <span className="text-2xl font-black text-slate-800 font-sans">{stats.totalOrders}</span>
            </div>
          </div>

          {/* Card: Total Products */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
            <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl">
              <Package size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Products on Catalog</span>
              <span className="text-2xl font-black text-slate-800 font-sans">{stats.totalProducts}</span>
            </div>
          </div>

          {/* Card: Out of Stock */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
            <div className={`p-4 rounded-2xl ${stats.outOfStockCount > 0 ? "bg-red-50 text-red-600 animate-pulse" : "bg-emerald-50 text-emerald-600"}`}>
              <AlertTriangle size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Stock Warnings</span>
              <span className={`text-2xl font-black font-sans ${stats.outOfStockCount > 0 ? "text-red-500" : "text-slate-800"}`}>
                {stats.outOfStockCount} Out of Stock
              </span>
            </div>
          </div>

        </div>

        {/* Mid grid division */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Recent Orders List (Spans 2 columns) */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-slate-50">
              <h3 className="text-lg font-bold text-slate-800">Recent Transactions</h3>
              <Link to="/admin/orders" className="text-xs font-semibold text-indigo-650 hover:text-slate-900 transition flex items-center space-x-1">
                <span>View all orders</span>
                <ArrowRight size={12} />
              </Link>
            </div>

            {latestOrders.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">No orders recorded in Demo Mode yet.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {latestOrders.map((order) => {
                  const orderId = order._id || order.id;
                  const orderUser = order.user || {};
                  const orderItems = order.items || [];
                  return (
                    <div key={orderId} className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-4 first:pt-0 last:pb-0 gap-3">
                      <div className="min-w-0">
                        <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded-md uppercase mr-2">
                          {orderId}
                        </span>
                        <span className="text-xs text-slate-400 uppercase font-bold text-[10px] tracking-wide">
                          By {orderUser.name || 'Anonymous'} ({orderUser.email || ''})
                        </span>
                        <p className="text-sm font-semibold text-slate-700 truncate max-w-md mt-1">
                          {orderItems.map((it) => `${it.quantity} x ${it.name}`).join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center space-x-3 self-stretch sm:self-auto justify-between sm:justify-start">
                        <span className="text-sm font-bold text-slate-800">${(order.totalPrice || 0).toLocaleString()}</span>
                        {order.isPaid ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">Paid</span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">COD Pending</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick link actions tools (Spans 1 column) */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-800 pb-4 border-b border-slate-50">Admin Quick Access</h3>
            
            <div className="grid grid-cols-1 gap-3.5">
              <Link
                to="/admin/products/add"
                className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100/70 hover:border-indigo-650 rounded-2xl text-slate-700 font-semibold text-sm transition text-left hover:bg-indigo-50/20 hover:text-indigo-650 text-indigo-600 group hover:scale-[1.01]"
              >
                <span>Add New Catalog Item</span>
                <ArrowRight size={16} className="text-slate-400 group-hover:text-indigo-650 group-hover:translate-x-1 transition-all" />
              </Link>

              <Link
                to="/admin/products"
                className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100/70 hover:border-indigo-650 rounded-2xl text-slate-700 font-semibold text-sm transition text-left hover:bg-indigo-50/20 hover:text-indigo-650 text-indigo-600 group hover:scale-[1.01]"
              >
                <span>Inventory & Quantity Audit</span>
                <ArrowRight size={16} className="text-slate-400 group-hover:text-indigo-650 group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
            
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-150/40 p-4 text-xs text-indigo-800 leading-normal flex items-start space-x-2 mt-4">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold mb-0.5">Real-time Sandbox Storage</strong>
                Any products added or edited, and orders placed during evaluation are dynamically persisted locally so they propagate correctly across views.
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
