import { useState, useEffect, useCallback } from 'react';
import { menuApi } from '../api/api';

const CATEGORIES = ['General', 'Bread', 'Rice', 'Chicken', 'Egg', 'Vegetarian', 'Beverage', 'Dessert', 'Snacks'];

export default function MenuManager({ addToast }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [catFilter, setCatFilter] = useState('All');
  const [form, setForm] = useState({ name: '', price: '', category: 'General' });

  const fetchMenu = useCallback(async () => {
    try {
      const res = await menuApi.getAll();
      setMenuItems(res.data.menu || []);
    } catch {
      addToast('Failed to load menu', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  async function handleAddItem(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.price) {
      addToast('Name and price are required', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await menuApi.addItem({
        name: form.name.trim(),
        price: parseFloat(form.price),
        category: form.category,
      });
      setMenuItems((prev) => [...prev, res.data.item]);
      setForm({ name: '', price: '', category: 'General' });
      addToast(`"${res.data.item.name}" added to menu ✨`, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add item', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(id) {
    try {
      const res = await menuApi.toggleItem(id);
      setMenuItems((prev) =>
        prev.map((item) => (item._id === id ? res.data.item : item))
      );
      const isNowAvailable = res.data.item.isAvailable;
      addToast(
        `"${res.data.item.name}" ${isNowAvailable ? 'enabled ✅' : 'disabled 🔴'}`,
        isNowAvailable ? 'success' : 'info'
      );
    } catch {
      addToast('Failed to toggle item', 'error');
    }
  }

  async function handleDelete(id, name) {
    if (!confirm(`Delete "${name}" from menu? This cannot be undone.`)) return;
    try {
      await menuApi.deleteItem(id);
      setMenuItems((prev) => prev.filter((item) => item._id !== id));
      addToast(`"${name}" removed from menu`, 'info');
    } catch {
      addToast('Failed to delete item', 'error');
    }
  }

  // All unique categories from existing menu items
  const existingCategories = [...new Set(menuItems.map((i) => i.category).filter(Boolean))];
  const allCategories = ['All', ...new Set([...existingCategories, ...CATEGORIES])];

  const filtered = catFilter === 'All' ? menuItems : menuItems.filter((i) => i.category === catFilter);
  const availableCount = menuItems.filter((i) => i.isAvailable).length;

  return (
    <section aria-label="Menu management">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Menu Manager</h2>
          <p className="page-subtitle">
            {menuItems.length} items · {availableCount} available · {menuItems.length - availableCount} unavailable
          </p>
        </div>
      </div>

      <div className="menu-layout">
        {/* Add Item Form */}
        <aside>
          <div className="form-card">
            <h2>➕ Add Menu Item</h2>
            <form onSubmit={handleAddItem} noValidate>
              <div className="form-group">
                <label htmlFor="item-name" className="form-label">Item Name *</label>
                <input
                  id="item-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Chicken Biryani"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="item-price" className="form-label">Price (₹) *</label>
                <input
                  id="item-price"
                  type="number"
                  className="form-input"
                  placeholder="e.g. 120"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  min="0"
                  step="0.5"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="item-category" className="form-label">Category</label>
                <select
                  id="item-category"
                  className="form-input"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  style={{ cursor: 'pointer' }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <button
                id="add-menu-item-btn"
                type="submit"
                className="submit-btn"
                disabled={submitting}
              >
                {submitting ? '⏳ Adding...' : '✨ Add to Menu'}
              </button>
            </form>
          </div>

          {/* Quick Stats */}
          <div style={{ marginTop: '1rem' }}>
            <div className="stats-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="stat-card">
                <div className="stat-label">Available</div>
                <div className="stat-value green">{availableCount}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Unavailable</div>
                <div className="stat-value" style={{ color: '#ef5350' }}>
                  {menuItems.length - availableCount}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Menu Items List */}
        <div>
          {/* Category Filter */}
          <div className="category-filter" role="group" aria-label="Filter by category">
            {['All', ...new Set(menuItems.map((i) => i.category).filter(Boolean))].map((cat) => (
              <button
                key={cat}
                id={`cat-filter-${cat.toLowerCase()}`}
                className={`cat-btn ${catFilter === cat ? 'active' : ''}`}
                onClick={() => setCatFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="menu-list-card">
            <div className="menu-list-header">
              <h2>🍽️ Menu Items</h2>
              <span className="menu-count">{filtered.length} items</span>
            </div>

            {loading ? (
              <div className="loading-wrapper" style={{ padding: '3rem' }}>
                <div className="spinner" aria-label="Loading menu" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state" style={{ padding: '3rem 2rem' }}>
                <span className="empty-icon">🍽️</span>
                <h3>No items yet</h3>
                <p>Add your first menu item using the form on the left.</p>
              </div>
            ) : (
              <div className="menu-items-list" role="list">
                {filtered.map((item) => (
                  <div
                    key={item._id}
                    className="menu-item-row"
                    role="listitem"
                    aria-label={`${item.name}, ₹${item.price}, ${item.isAvailable ? 'available' : 'unavailable'}`}
                  >
                    <div className="menu-item-info">
                      <div className="menu-item-name">{item.name}</div>
                      <div className="menu-item-category">{item.category || 'General'}</div>
                    </div>

                    <div className="menu-item-price">₹{item.price}</div>

                    <span className={`availability-badge ${item.isAvailable ? 'available' : 'unavailable'}`}>
                      {item.isAvailable ? '● ON' : '● OFF'}
                    </span>

                    <button
                      id={`toggle-${item._id}`}
                      className="icon-btn"
                      onClick={() => handleToggle(item._id)}
                      title={item.isAvailable ? 'Mark as unavailable' : 'Mark as available'}
                      aria-label={`Toggle availability for ${item.name}`}
                    >
                      {item.isAvailable ? '🔴' : '🟢'}
                    </button>

                    <button
                      id={`delete-menu-${item._id}`}
                      className="icon-btn delete"
                      onClick={() => handleDelete(item._id, item.name)}
                      title="Delete item"
                      aria-label={`Delete ${item.name}`}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
