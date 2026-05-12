import { ordersApi } from '../api/api';
import { CheckCircle2, Clock, CookingPot, MapPin, Phone, Trash2 } from 'lucide-react';

const STATUS = {
  Pending: { Icon: Clock, bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  Cooking: { Icon: CookingPot, bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Delivered: { Icon: CheckCircle2, bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
};

function timeAgo(dateStr) {
  const diff = Math.floor((new Date() - new Date(dateStr)) / 60000);
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${diff}m ago`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function OrderCard({ order, onStatusChange, onDelete, addToast }) {
  const { _id, customerPhone, items, deliveryLocation, totalAmount, status, createdAt } = order;
  const shortId = _id?.slice(-6).toUpperCase();
  const s = STATUS[status] || STATUS.Pending;
  const StatusIcon = s.Icon;

  async function handleStatus(newStatus) {
    if (newStatus === status) return;
    try { await ordersApi.updateStatus(_id, newStatus); onStatusChange(_id, newStatus); addToast(`Order #${shortId} → ${newStatus}`, 'success'); }
    catch { addToast('Failed to update status', 'error'); }
  }

  async function handleDelete() {
    if (!confirm(`Delete order #${shortId}?`)) return;
    try { await ordersApi.deleteOrder(_id); onDelete(_id); addToast(`Order #${shortId} deleted`, 'info'); }
    catch { addToast('Failed to delete order', 'error'); }
  }

  return (
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all card-enter overflow-hidden">
      {/* Top status bar */}
      <div className={`h-1 ${status === 'Pending' ? 'bg-yellow-400' : status === 'Cooking' ? 'bg-blue-400' : 'bg-green-400'}`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="text-xs text-gray-400 font-mono mb-0.5">#{shortId}</div>
            <div className="font-semibold text-gray-900 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-gray-400" aria-hidden="true" />
              <span>{customerPhone || 'Unknown'}</span>
            </div>
            <div className="text-xs text-gray-400 mt-0.5">{timeAgo(createdAt)}</div>
          </div>
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${s.bg} ${s.text} ${s.border}`}>
            <StatusIcon className="w-4 h-4" aria-hidden="true" />
            {status}
          </span>
        </div>

        {/* Items */}
        <div className="space-y-1.5 mb-4">
          {items?.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-sm">
              <span className="text-gray-700 font-medium">{item.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">×{item.quantity}</span>
                <span className="text-gray-600 font-medium">₹{(item.price * item.quantity).toFixed(0)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between py-3 border-t border-b border-gray-100 mb-4">
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <MapPin className="w-4 h-4 text-gray-400" aria-hidden="true" />
            {deliveryLocation || 'Not specified'}
          </span>
          <span className="font-bold text-orange-500 text-lg">₹{totalAmount?.toFixed(0) || 0}</span>
        </div>

        {/* Status buttons */}
        <div className="flex gap-2">
          {['Pending', 'Cooking', 'Delivered'].map(statusKey => {
            const Icon = STATUS[statusKey].Icon;
            return (
            <button key={statusKey} id={`status-${_id}-${statusKey.toLowerCase()}`} onClick={() => handleStatus(statusKey)} disabled={status === statusKey}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${status === statusKey ? 'opacity-40 cursor-default bg-gray-100 text-gray-500' : 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600'}`}>
              <span className="inline-flex items-center justify-center mr-1.5">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              {statusKey}
            </button>
            );
          })}
          <button id={`delete-${_id}`} onClick={handleDelete}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-gray-50 border border-gray-200 text-gray-400 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all">
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
