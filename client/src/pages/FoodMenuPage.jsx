import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mic, UtensilsCrossed } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

const FOOD_IMG = {
  Chicken: '/food/chicken.png',
  Rice: '/food/rice.png',
  Bread: '/food/bread.png',
  Vegetarian: '/food/vegetarian.png',
  Dessert: '/food/dessert.png',
  Beverage: '/food/beverage.png',
  Egg: '/food/egg.png',
  Snacks: '/food/snacks.png',
  General: '/food/chicken.png',
};

export default function FoodMenuPage() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('All');

  useEffect(() => {
    fetch(`${API_URL}/api/menu/available`)
      .then(r => r.json()).then(d => setMenu(d.menu || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...new Set(menu.map(i => i.category).filter(Boolean))];
  const filtered = catFilter === 'All' ? menu : menu.filter(i => i.category === catFilter);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-playfair text-4xl font-bold text-gray-900 mb-2">Our Menu</h1>
        <p className="text-gray-500 text-lg">Fresh, delicious food made with love</p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map(cat => (
          <button key={cat} id={`cat-tab-${cat.toLowerCase()}`} onClick={() => setCatFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border ${catFilter === cat ? 'bg-orange-500 text-white border-orange-500 shadow-md' : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300 hover:text-orange-600'}`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-10 h-10 border-4 border-gray-100 border-t-orange-500 rounded-full spin-anim" />
          <p className="text-gray-400">Loading menu...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <UtensilsCrossed className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
          <h3 className="font-playfair text-2xl font-bold text-gray-700 mb-2">No items available</h3>
          <p className="text-gray-400">Check back soon — the kitchen is working!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map((item, idx) => (
            <div key={item._id || idx} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden group">
              <div className="h-40 overflow-hidden">
                <img
                  src={FOOD_IMG[item.category] || FOOD_IMG.General}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={e => { e.target.src = FOOD_IMG.General; }}
                />
              </div>
              <div className="p-4">
                <span className="text-xs font-semibold text-orange-500 uppercase tracking-wider">{item.category || 'General'}</span>
                <h3 className="font-semibold text-gray-900 mt-1 mb-3 text-sm leading-snug">{item.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-orange-500 text-lg">₹{item.price}</span>
                  <span className="text-xs bg-green-50 text-green-600 font-semibold px-2 py-0.5 rounded-full">Available</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CTA Banner */}
      {!loading && filtered.length > 0 && (
        <div className="mt-12 p-6 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-white shadow-xl">
          <div className="flex items-center gap-4">
            <Mic className="w-10 h-10 text-white" aria-hidden="true" />
            <div>
              <h3 className="font-playfair font-bold text-xl">Ready to order?</h3>
              <p className="text-orange-100 text-sm">Use our AI voice bot to place your order instantly!</p>
            </div>
          </div>
          <Link to="/order" className="flex-shrink-0 px-6 py-3 bg-white text-orange-600 font-bold rounded-full hover:shadow-lg transition-all hover:-translate-y-0.5 inline-flex items-center gap-2">
            Place Voice Order
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
