import { useState, useEffect, useCallback } from 'react';
import { menuApi } from '../api/api';
import { Loader2, Plus, ToggleLeft, ToggleRight, Trash2, UtensilsCrossed } from 'lucide-react';

const CATEGORIES = ['General', 'Bread', 'Rice', 'Chicken', 'Egg', 'Vegetarian', 'Beverage', 'Dessert', 'Snacks'];

export default function MenuManager({ addToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [catFilter, setCatFilter] = useState('All');
  const [form, setForm] = useState({ name: '', price: '', category: 'General' });

  const fetchMenu = useCallback(async () => {
    try { const r = await menuApi.getAll(); setItems(r.data.menu || []); }
    catch { addToast('Failed to load menu', 'error'); }
    finally { setLoading(false); }
  }, [addToast]);

  useEffect(() => { fetchMenu(); }, [fetchMenu]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.price) { addToast('Name and price required', 'error'); return; }
    setSubmitting(true);
    try {
      const r = await menuApi.addItem({ name: form.name.trim(), price: parseFloat(form.price), category: form.category });
      setItems(p => [...p, r.data.item]);
      setForm({ name: '', price: '', category: 'General' });
      addToast(`"${r.data.item.name}" added`, 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Failed to add item', 'error'); }
    finally { setSubmitting(false); }
  }

  async function handleToggle(id) {
    try {
      const r = await menuApi.toggleItem(id);
      setItems(p => p.map(i => i._id === id ? r.data.item : i));
      addToast(`"${r.data.item.name}" ${r.data.item.isAvailable ? 'enabled' : 'disabled'}`, r.data.item.isAvailable ? 'success' : 'info');
    } catch { addToast('Failed to toggle item', 'error'); }
  }

  async function handleDelete(id, name) {
    if (!confirm(`Delete "${name}"?`)) return;
    try { await menuApi.deleteItem(id); setItems(p => p.filter(i => i._id !== id)); addToast(`"${name}" removed`, 'info'); }
    catch { addToast('Failed to delete', 'error'); }
  }

  const categories = ['All', ...new Set(items.map(i => i.category).filter(Boolean))];
  const filtered = catFilter === 'All' ? items : items.filter(i => i.category === catFilter);
  const available = items.filter(i => i.isAvailable).length;

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-playfair text-3xl font-bold text-gray-900">Menu Manager</h2>
        <p className="text-gray-400 text-sm mt-0.5">{items.length} items · {available} available · {items.length - available} unavailable</p>
      </div>

      <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* Add Item Form */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-playfair font-bold text-lg text-gray-900 mb-5">Add Menu Item</h3>
          <form onSubmit={handleAdd} className="space-y-4" noValidate>
            <div>
              <label htmlFor="item-name" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Item Name *</label>
              <input id="item-name" type="text"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                placeholder="e.g. Chicken Biryani" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label htmlFor="item-price" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Price (₹) *</label>
              <input id="item-price" type="number"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                placeholder="e.g. 120" value={form.price} min="0" step="0.5"
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
            </div>
            <div>
              <label htmlFor="item-category" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Category</label>
              <select id="item-category"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition cursor-pointer bg-white"
                value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button id="add-menu-item-btn" type="submit" disabled={submitting}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl shadow hover:shadow-lg transition-all hover:-translate-y-0.5">
              <span className="inline-flex items-center justify-center gap-2">
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add to Menu
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-green-50 border border-green-100 rounded-xl p-3 text-center">
              <div className="text-xs text-green-600 font-semibold mb-0.5">Available</div>
              <div className="font-playfair text-2xl font-bold text-green-600">{available}</div>
            </div>
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-center">
              <div className="text-xs text-red-500 font-semibold mb-0.5">Unavailable</div>
              <div className="font-playfair text-2xl font-bold text-red-500">{items.length - available}</div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div>
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map(cat => (
              <button key={cat} id={`cat-filter-${cat.toLowerCase()}`} onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${catFilter === cat ? 'bg-orange-500 text-white shadow' : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300 hover:text-orange-600'}`}>
                {cat}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-playfair font-bold text-gray-900 inline-flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-orange-500" aria-hidden="true" />
                Menu Items
              </h3>
              <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">{filtered.length} items</span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-4 border-orange-100 border-t-orange-500 rounded-full spin-anim" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <UtensilsCrossed className="w-10 h-10 text-gray-300 mx-auto mb-2" aria-hidden="true" />
                <p className="text-sm">No items yet. Add your first menu item!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto">
                {filtered.map(item => (
                  <div key={item._id} className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 text-sm truncate">{item.name}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{item.category || 'General'}</div>
                    </div>
                    <div className="font-bold text-orange-500 text-sm min-w-[3.5rem] text-right">₹{item.price}</div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${item.isAvailable ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                      {item.isAvailable ? '● ON' : '● OFF'}
                    </span>
                    <button id={`toggle-${item._id}`} onClick={() => handleToggle(item._id)} title={item.isAvailable ? 'Disable' : 'Enable'}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-sm hover:bg-gray-100 transition-colors">
                      {item.isAvailable
                        ? <ToggleRight className="w-4 h-4 text-red-500" aria-hidden="true" />
                        : <ToggleLeft className="w-4 h-4 text-green-600" aria-hidden="true" />}
                    </button>
                    <button id={`delete-menu-${item._id}`} onClick={() => handleDelete(item._id, item.name)} title="Delete"
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-sm hover:bg-red-50 hover:border-red-200 transition-colors">
                      <Trash2 className="w-4 h-4 text-gray-500" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
