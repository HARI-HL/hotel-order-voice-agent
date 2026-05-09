import { ordersApi } from '../api/api';

const STATUS_CONFIG = {
  Pending: { emoji: '⏳', label: 'Pending' },
  Cooking: { emoji: '🍳', label: 'Cooking' },
  Delivered: { emoji: '✅', label: 'Delivered' },
};

function formatTime(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function OrderCard({ order, onStatusChange, onDelete, addToast }) {
  const { _id, customerPhone, items, deliveryLocation, totalAmount, status, createdAt } = order;
  const shortId = _id?.slice(-6).toUpperCase();

  async function handleStatusChange(newStatus) {
    if (newStatus === status) return;
    try {
      await ordersApi.updateStatus(_id, newStatus);
      onStatusChange(_id, newStatus);
      addToast(`Order #${shortId} marked as ${newStatus}`, 'success');
    } catch {
      addToast('Failed to update status', 'error');
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete order #${shortId}? This cannot be undone.`)) return;
    try {
      await ordersApi.deleteOrder(_id);
      onDelete(_id);
      addToast(`Order #${shortId} deleted`, 'info');
    } catch {
      addToast('Failed to delete order', 'error');
    }
  }

  return (
    <article className="order-card" aria-label={`Order ${shortId}`}>
      {/* Header */}
      <div className="order-card-header">
        <div>
          <div className="order-id">Order #{shortId}</div>
          <div className="order-phone">
            <span>📞</span>
            {customerPhone || 'Unknown'}
          </div>
          <div className="order-time">{formatTime(createdAt)}</div>
        </div>
        <span className={`status-badge ${status}`}>
          {STATUS_CONFIG[status]?.emoji} {status}
        </span>
      </div>

      {/* Items */}
      <div className="order-items" role="list" aria-label="Order items">
        {items?.map((item, idx) => (
          <div key={idx} className="order-item-row" role="listitem">
            <span className="item-name">{item.name}</span>
            <span className="item-qty">×{item.quantity}</span>
            <span className="item-price">₹{(item.price * item.quantity).toFixed(0)}</span>
          </div>
        ))}
      </div>

      <hr className="order-divider" />

      {/* Footer: location + total */}
      <div className="order-footer">
        <span className="order-location">
          <span>📍</span>
          {deliveryLocation || 'Not specified'}
        </span>
        <span className="order-total">₹{totalAmount?.toFixed(0) || 0}</span>
      </div>

      {/* Status Actions */}
      <div className="status-actions" role="group" aria-label="Update order status">
        {Object.keys(STATUS_CONFIG).map((s) => (
          <button
            key={s}
            id={`status-${_id}-${s.toLowerCase()}`}
            className={`status-btn ${s.toLowerCase()} ${status === s ? 'active-status' : ''}`}
            onClick={() => handleStatusChange(s)}
            disabled={status === s}
            aria-pressed={status === s}
            title={`Mark as ${s}`}
          >
            {STATUS_CONFIG[s].emoji} {s}
          </button>
        ))}
        <button
          id={`delete-${_id}`}
          className="status-btn delete"
          onClick={handleDelete}
          title="Delete order"
          aria-label={`Delete order ${shortId}`}
        >
          🗑️
        </button>
      </div>
    </article>
  );
}
