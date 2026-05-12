import { useState, useEffect, useCallback } from 'react';
import { ordersApi } from '../api/api';
import OrderCard from './OrderCard';
import { AlertTriangle, CheckCircle2, ClipboardList, Clock, CookingPot, Inbox } from 'lucide-react';

const POLL = 5000;

export default function OrderList({ addToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('All');

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true); else setRefreshing(true);
    try { const r = await ordersApi.getAll(); setOrders(r.data.orders || []); setError(''); }
    catch { setError('Failed to load orders. Make sure the backend is running.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchOrders(false); }, [fetchOrders]);
  useEffect(() => { const id = setInterval(() => fetchOrders(true), POLL); return () => clearInterval(id); }, [fetchOrders]);

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'Pending').length,
    cooking: orders.filter(o => o.status === 'Cooking').length,
    delivered: orders.filter(o => o.status === 'Delivered').length,
  };
  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <div className="w-12 h-12 border-4 border-orange-100 border-t-orange-500 rounded-full spin-anim" />
      <p className="text-gray-400">Loading orders...</p>
    </div>
  );

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="font-playfair text-3xl font-bold text-gray-900">Live Orders</h2>
          <p className="text-gray-400 text-sm mt-0.5">Auto-refreshes every 5 seconds</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          {refreshing && <div className="w-3.5 h-3.5 border-2 border-gray-200 border-t-orange-500 rounded-full spin-anim" />}
          Last updated: {new Date().toLocaleTimeString('en-IN')}
        </div>
      </div>

      {error && (
        <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Orders', val: stats.total, color: 'text-orange-500' },
          { label: 'Pending', val: stats.pending, color: 'text-yellow-600' },
          { label: 'Cooking', val: stats.cooking, color: 'text-blue-600' },
          { label: 'Delivered', val: stats.delivered, color: 'text-green-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">{s.label}</div>
            <div className={`font-playfair text-4xl font-bold ${s.color}`}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'All', label: 'All', Icon: ClipboardList },
          { key: 'Pending', label: 'Pending', Icon: Clock },
          { key: 'Cooking', label: 'Cooking', Icon: CookingPot },
          { key: 'Delivered', label: 'Delivered', Icon: CheckCircle2 },
        ].map(f => (
          <button key={f.key} id={`filter-${f.key.toLowerCase()}`} onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${filter === f.key ? 'bg-orange-500 text-white shadow' : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300 hover:text-orange-600'}`}>
            <span className="inline-flex items-center gap-2">
              <f.Icon className="w-4 h-4" aria-hidden="true" />
              <span>{f.label}</span>
            </span>
            {f.key !== 'All' && <span className="ml-1.5 opacity-70">({stats[f.key.toLowerCase()]})</span>}
          </button>
        ))}
      </div>

      {/* Orders grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-24">
          <Inbox className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
          <h3 className="font-playfair text-2xl font-bold text-gray-600 mb-2">No {filter !== 'All' ? filter.toLowerCase() : ''} orders yet</h3>
          <p className="text-gray-400 text-sm">
            {filter === 'All' ? 'Orders appear here when customers place them via the AI voice agent.' : `No "${filter}" orders at the moment.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(order => (
            <OrderCard key={order._id} order={order}
              onStatusChange={(id, s) => setOrders(p => p.map(o => o._id === id ? { ...o, status: s } : o))}
              onDelete={id => setOrders(p => p.filter(o => o._id !== id))}
              addToast={addToast}
            />
          ))}
        </div>
      )}
    </div>
  );
}
