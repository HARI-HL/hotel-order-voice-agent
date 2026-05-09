import { useState, useEffect, useCallback } from 'react';
import { ordersApi } from '../api/api';
import OrderCard from './OrderCard';

const POLL_INTERVAL = 5000; // 5 seconds

export default function OrderList({ addToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setIsRefreshing(true);
    try {
      const res = await ordersApi.getAll();
      setOrders(res.data.orders || []);
      setError('');
    } catch (err) {
      setError('Failed to load orders. Make sure your backend is running.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchOrders(false);
  }, [fetchOrders]);

  // Polling every 5s
  useEffect(() => {
    const interval = setInterval(() => fetchOrders(true), POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  function handleStatusChange(id, newStatus) {
    setOrders((prev) =>
      prev.map((o) => (o._id === id ? { ...o, status: newStatus } : o))
    );
  }

  function handleDelete(id) {
    setOrders((prev) => prev.filter((o) => o._id !== id));
  }

  // Stats
  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'Pending').length,
    cooking: orders.filter((o) => o.status === 'Cooking').length,
    delivered: orders.filter((o) => o.status === 'Delivered').length,
  };

  // Filtered list
  const filtered = statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter);

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner" aria-label="Loading orders" />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading orders...</p>
      </div>
    );
  }

  return (
    <section aria-label="Live orders feed">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Live Orders</h2>
          <p className="page-subtitle">Auto-refreshes every 5 seconds</p>
        </div>
        <div className="refresh-info">
          {isRefreshing && <span className="refresh-spinner" aria-label="Refreshing" />}
          <span>Last updated: {new Date().toLocaleTimeString('en-IN')}</span>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="error-banner" role="alert">
          ⚠️ {error}
        </div>
      )}

      {/* Stats Row */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value orange">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value yellow">{stats.pending}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cooking</div>
          <div className="stat-value blue">{stats.cooking}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Delivered</div>
          <div className="stat-value green">{stats.delivered}</div>
        </div>
      </div>

      {/* Status Filter */}
      <div className="category-filter" role="group" aria-label="Filter by status">
        {['All', 'Pending', 'Cooking', 'Delivered'].map((s) => (
          <button
            key={s}
            id={`filter-${s.toLowerCase()}`}
            className={`cat-btn ${statusFilter === s ? 'active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s === 'All' ? '📋 All' : s === 'Pending' ? '⏳ Pending' : s === 'Cooking' ? '🍳 Cooking' : '✅ Delivered'}
            {s !== 'All' && (
              <span style={{ marginLeft: '4px', opacity: 0.7 }}>
                ({s === 'Pending' ? stats.pending : s === 'Cooking' ? stats.cooking : stats.delivered})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Order Grid */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📭</span>
          <h3>No {statusFilter !== 'All' ? statusFilter.toLowerCase() : ''} orders yet</h3>
          <p>
            {statusFilter === 'All'
              ? 'Orders will appear here when customers call and place orders via the AI voice agent.'
              : `No orders with status "${statusFilter}" at the moment.`}
          </p>
        </div>
      ) : (
        <div className="orders-grid">
          {filtered.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              addToast={addToast}
            />
          ))}
        </div>
      )}
    </section>
  );
}
