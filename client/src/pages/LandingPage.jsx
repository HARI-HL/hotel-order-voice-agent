import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  BarChart3,
  Camera,
  ChevronDown,
  CircleDot,
  Clock,
  Globe,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Mic,
  Phone,
  Play,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

// ── Static showcase menu with 20+ items (images from Unsplash/Pexels CDN) ──
const SHOWCASE_MENU = [
  // Rice & Biryani
  {
    id: 's1', name: 'Chicken Biryani', category: 'Biryani', price: 180,
    img: 'https://images.unsplash.com/photo-1563379091339-03246963d96b?w=400&q=80',
  },
  {
    id: 's2', name: 'Mutton Biryani', category: 'Biryani', price: 230,
    img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&q=80',
  },
  {
    id: 's3', name: 'Veg Biryani', category: 'Biryani', price: 130,
    img: 'https://images.unsplash.com/photo-1645177628172-a5eb28a4bf18?w=400&q=80',
  },
  // Gravies
  {
    id: 's4', name: 'Chicken Curry', category: 'Gravy', price: 160,
    img: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&q=80',
  },
  {
    id: 's5', name: 'Mutton Gravy', category: 'Gravy', price: 200,
    img: 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&q=80',
  },
  {
    id: 's6', name: 'Dal Tadka', category: 'Gravy', price: 90,
    img: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80',
  },
  {
    id: 's7', name: 'Paneer Butter Masala', category: 'Gravy', price: 140,
    img: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&q=80',
  },
  // Grill
  {
    id: 's8', name: 'Grilled Chicken', category: 'Grill', price: 220,
    img: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=400&q=80',
  },
  {
    id: 's9', name: 'Seekh Kebab', category: 'Grill', price: 190,
    img: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&q=80',
  },
  {
    id: 's10', name: 'BBQ Chicken Wings', category: 'Grill', price: 210,
    img: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400&q=80',
  },
  // Crispy / Fried
  {
    id: 's11', name: 'Crispy Fried Chicken', category: 'Crispy', price: 180,
    img: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&q=80',
  },
  {
    id: 's12', name: 'Chicken 65', category: 'Crispy', price: 160,
    img: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=400&q=80',
  },
  {
    id: 's13', name: 'Fish Fry', category: 'Crispy', price: 170,
    img: 'https://images.unsplash.com/photo-1580217593608-8c5e5a3d0a64?w=400&q=80',
  },
  // Korean Chicken
  {
    id: 's14', name: 'Korean Fried Chicken', category: 'Korean', price: 250,
    img: 'https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=400&q=80',
  },
  {
    id: 's15', name: 'Gochujang Chicken', category: 'Korean', price: 260,
    img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
  },
  // Breads / Indian
  {
    id: 's16', name: 'Butter Naan', category: 'Bread', price: 40,
    img: 'https://images.unsplash.com/photo-1600850056064-a8b809d5eb72?w=400&q=80',
  },
  {
    id: 's17', name: 'Tandoori Roti', category: 'Bread', price: 30,
    img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80',
  },
  // Starters / Snacks
  {
    id: 's18', name: 'Prawn Masala', category: 'Starters', price: 280,
    img: 'https://images.unsplash.com/photo-1625943553852-781c6dd46faa?w=400&q=80',
  },
  {
    id: 's19', name: 'Veg Spring Rolls', category: 'Starters', price: 100,
    img: 'https://images.unsplash.com/photo-1606787619248-f301830a5a57?w=400&q=80',
  },
  {
    id: 's20', name: 'Samosa (2 pcs)', category: 'Starters', price: 50,
    img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80',
  },
  // Desserts & Beverages
  {
    id: 's21', name: 'Gulab Jamun', category: 'Dessert', price: 60,
    img: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&q=80',
  },
  {
    id: 's22', name: 'Mango Lassi', category: 'Beverage', price: 70,
    img: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&q=80',
  },
];

const CATEGORY_FILTERS = ['All', 'Biryani', 'Gravy', 'Grill', 'Crispy', 'Korean', 'Starters', 'Bread', 'Dessert', 'Beverage'];

const CATEGORY_COLORS = {
  Biryani:  { bg: 'bg-amber-100',  text: 'text-amber-700' },
  Gravy:    { bg: 'bg-red-100',    text: 'text-red-700'   },
  Grill:    { bg: 'bg-orange-100', text: 'text-orange-700' },
  Crispy:   { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  Korean:   { bg: 'bg-pink-100',   text: 'text-pink-700'  },
  Starters: { bg: 'bg-teal-100',   text: 'text-teal-700'  },
  Bread:    { bg: 'bg-stone-100',  text: 'text-stone-700' },
  Dessert:  { bg: 'bg-purple-100', text: 'text-purple-700' },
  Beverage: { bg: 'bg-blue-100',   text: 'text-blue-700'  },
};

const NAV_LINKS = [
  { label: 'Menu',     href: '#menu'     },
  { label: 'Features', href: '#features'  },
  { label: 'Contact',  href: '#contact'   },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const [liveMenu, setLiveMenu]   = useState([]);
  const [menuOpen, setMenuOpen]   = useState(false);

  // Close mobile drawer when route anchor is clicked
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    fetch(`${API_URL}/api/menu/available`)
      .then(r => r.json())
      .then(d => setLiveMenu(d.menu || []))
      .catch(() => {});
  }, []);

  // Prevent body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const displayItems = activeCategory === 'All'
    ? SHOWCASE_MENU
    : SHOWCASE_MENU.filter(i => i.category === activeCategory);

  return (
    <div className="min-h-screen bg-white font-inter">

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">

          {/* Brand */}
          <button
            onClick={() => { closeMenu(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2 cursor-pointer z-10"
          >
            <UtensilsCrossed className="w-6 h-6 text-orange-500" aria-hidden="true" />
            <span className="font-playfair font-bold text-xl text-gray-900">Aanandham</span>
          </button>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
            {NAV_LINKS.map(l => (
              <a key={l.label} href={l.href} className="hover:text-orange-500 transition-colors">{l.label}</a>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span className="text-sm text-gray-500">Hi, {user.name?.split(' ')[0]}</span>
                <button
                  onClick={() => navigate(user.role === 'owner' ? '/dashboard' : '/menu')}
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-full shadow transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  <span className="inline-flex items-center gap-2">
                    {user.role === 'owner' ? 'Dashboard' : 'Order Now'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-orange-500 transition-colors">Login</Link>
                <Link to="/register" className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-full shadow transition-all hover:shadow-lg hover:-translate-y-0.5">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile — right side: optional quick CTA + hamburger */}
          <div className="flex md:hidden items-center gap-2">
            {user && (
              <button
                onClick={() => navigate(user.role === 'owner' ? '/dashboard' : '/menu')}
                className="px-3 py-1.5 bg-orange-500 text-white text-xs font-bold rounded-full shadow"
              >
                {user.role === 'owner' ? 'Dashboard' : 'Order'}
              </button>
            )}

            {/* Hamburger button */}
            <button
              id="mobile-menu-btn"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              className="w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-orange-50 transition-colors"
            >
              {/* Animated 3-bar → X */}
              <span
                className={`block h-0.5 w-5 bg-gray-800 rounded-full transition-all duration-300 origin-center ${
                  menuOpen ? 'rotate-45 translate-y-2' : ''
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-gray-800 rounded-full transition-all duration-300 ${
                  menuOpen ? 'opacity-0 scale-x-0' : ''
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-gray-800 rounded-full transition-all duration-300 origin-center ${
                  menuOpen ? '-rotate-45 -translate-y-2' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* ── Mobile Drawer ── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            menuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="bg-white border-t border-gray-100 px-5 py-5 flex flex-col gap-1 shadow-lg">
            {/* Nav links */}
            {NAV_LINKS.map(l => (
              <a
                key={l.label}
                href={l.href}
                onClick={closeMenu}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-gray-700 font-medium hover:bg-orange-50 hover:text-orange-500 transition-colors text-sm"
              >
                <span className="text-orange-400 text-base">
                  {l.label === 'Menu' ? (
                    <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />
                  ) : l.label === 'Features' ? (
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>
                {l.label}
              </a>
            ))}

            <div className="border-t border-gray-100 my-2" />

            {/* Auth CTA */}
            {user ? (
              <div className="flex flex-col gap-2 pt-1">
                <span className="text-xs text-gray-400 px-3">Signed in as <strong className="text-gray-700">{user.name?.split(' ')[0]}</strong></span>
                <button
                  onClick={() => { closeMenu(); navigate(user.role === 'owner' ? '/dashboard' : '/menu'); }}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow text-sm transition-all"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    {user.role === 'owner' ? 'Go to Dashboard' : 'Start Ordering'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow text-sm text-center transition-all"
                >
                  Get Started — It's Free
                </Link>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="w-full py-3 border border-gray-200 hover:border-orange-300 text-gray-700 font-semibold rounded-xl text-sm text-center transition-all hover:text-orange-500"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Overlay to close drawer when tapping outside */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 md:hidden"
          onClick={closeMenu}
        />
      )}

      {/* ── HERO ── */}
      <section className="relative h-[92vh] min-h-[600px] flex items-center justify-center hero-bg">
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
        <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto">
          <span className="inline-block px-4 py-1.5 bg-orange-500/90 text-white text-sm font-semibold rounded-full mb-6 shadow">AI-Powered Voice Ordering</span>
          <h1 className="font-playfair text-5xl md:text-7xl font-bold leading-tight mb-6">
            Taste the Future<br /><span className="text-orange-400">of Dining</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto mb-10 leading-relaxed">
            Order with your voice at Aanandham Restaurant. Real food, real fast — just speak and your meal is on its way.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <button
                onClick={() => navigate(user.role === 'owner' ? '/dashboard' : '/menu')}
                className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg rounded-full shadow-xl transition-all hover:-translate-y-1"
              >
                <span className="inline-flex items-center justify-center gap-2">
                  {user.role === 'owner' ? 'Go to Dashboard' : 'Start Ordering'}
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </span>
              </button>
            ) : (
              <>
                <Link to="/register" className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg rounded-full shadow-xl transition-all hover:-translate-y-1">
                  Start Ordering
                </Link>
                <Link to="/login" className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold text-lg rounded-full border border-white/30 backdrop-blur transition-all hover:-translate-y-1">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
        <ChevronDown className="absolute bottom-8 left-1/2 -translate-x-1/2 w-7 h-7 text-white/60 animate-bounce" aria-hidden="true" />
      </section>

      {/* ── MENU SHOWCASE ── */}
      <section id="menu" className="py-20 bg-orange-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <span className="inline-block px-3 py-1 bg-orange-100 text-orange-600 text-xs font-bold uppercase tracking-widest rounded-full mb-3">Our Specialities</span>
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-3">Explore Our Menu</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">From sizzling grills to rich gravies, Korean flavours to classic biryanis — something for every craving.</p>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {CATEGORY_FILTERS.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-full text-sm font-semibold border transition-all ${
                  activeCategory === cat
                    ? 'bg-orange-500 border-orange-500 text-white shadow-md'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300 hover:text-orange-500'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayItems.map((item) => {
              const colors = CATEGORY_COLORS[item.category] || { bg: 'bg-gray-100', text: 'text-gray-700' };
              return (
                <div key={item.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden group cursor-pointer">
                  <div className="h-44 overflow-hidden relative">
                    <img
                      src={item.img}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="p-4">
                    <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
                      {item.category}
                    </span>
                    <h3 className="font-semibold text-gray-900 mt-2 mb-3 text-sm leading-snug">{item.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-orange-500 text-lg">₹{item.price}</span>
                      <span className="text-xs bg-green-50 text-green-600 font-semibold px-2.5 py-1 rounded-full border border-green-100">Available</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live menu CTA */}
          <div className="text-center mt-12">
            <p className="text-gray-500 mb-4 text-sm">
              {liveMenu.length > 0 ? (
                <span className="inline-flex items-center gap-2">
                  <CircleDot className="w-4 h-4 text-red-500" aria-hidden="true" />
                  <span>{liveMenu.length} live items available today</span>
                </span>
              ) : (
                'Login to view today\'s live menu with real-time availability'
              )}
            </p>
            <Link
              to={user ? '/menu' : '/register'}
              className="inline-flex items-center gap-2 px-10 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-lg"
            >
              {user ? 'View Full Live Menu' : 'Sign Up to Order'}
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 bg-orange-100 text-orange-600 text-xs font-bold uppercase tracking-widest rounded-full mb-3">How It Works</span>
            <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-3">Order Smarter, Not Harder</h2>
            <p className="text-gray-500 text-lg">The most effortless way to enjoy great food</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { Icon: Mic, title: 'AI Voice Ordering', desc: 'Just speak your order — our AI understands Tamil, English & more, placing your order instantly.', step: '01' },
              { Icon: UtensilsCrossed, title: 'Live Menu Updates', desc: "Browse today's freshest items with real-time availability. No more ordering something that's sold out.", step: '02' },
              { Icon: BarChart3, title: 'Smart Dashboard', desc: 'Restaurant owners track every order live as it comes in. Zero delay, total control.', step: '03' },
            ].map(f => (
              <div key={f.title} className="relative p-8 bg-gradient-to-br from-orange-50 to-white rounded-2xl border border-orange-100 hover:border-orange-300 hover:shadow-xl transition-all group">
                <span className="absolute top-6 right-6 text-6xl font-black text-orange-100 group-hover:text-orange-200 transition-colors select-none">{f.step}</span>
                <div className="mb-5">
                  <f.Icon className="w-12 h-12 text-orange-500" aria-hidden="true" />
                </div>
                <h3 className="font-playfair text-xl font-bold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      {!user && (
        <section className="py-24 bg-gradient-to-br from-orange-500 via-orange-500 to-amber-500 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 50%, white 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
          <div className="relative max-w-2xl mx-auto px-6 text-center text-white">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold mb-4">Ready to order?</h2>
            <p className="text-orange-100 text-lg mb-10 leading-relaxed">Create your free account in seconds and start enjoying AI-powered voice ordering at Aanandham.</p>
            <Link to="/register" className="inline-block px-12 py-4 bg-white text-orange-600 font-bold text-lg rounded-full shadow-2xl hover:shadow-orange-200 hover:-translate-y-1 transition-all">
              <span className="inline-flex items-center gap-2">
                Create Free Account
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>
      )}

      {/* ── PROFESSIONAL FOOTER ── */}
      <footer id="contact" className="bg-gray-950 text-gray-300">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <UtensilsCrossed className="w-8 h-8 text-orange-500" aria-hidden="true" />
                <span className="font-playfair font-bold text-xl text-white">Aanandham</span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed mb-5">
                Authentic flavours crafted with love. Experience the finest South Indian & multi-cuisine dining with AI-powered ordering.
              </p>
              <div className="flex gap-3">
                {[
                  { Icon: Globe, label: 'Website' },
                  { Icon: Camera, label: 'Gallery' },
                  { Icon: MessageCircle, label: 'Support' },
                  { Icon: Play, label: 'Media' },
                ].map(({ Icon, label }) => (
                  <button key={label} aria-label={label} className="w-9 h-9 rounded-full bg-gray-800 hover:bg-orange-500 flex items-center justify-center transition-colors">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                {[
                  { label: 'Home', to: '/' },
                  { label: 'Our Menu', to: '#menu' },
                  { label: 'Sign In', to: '/login' },
                  { label: 'Create Account', to: '/register' },
                ].map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="hover:text-orange-400 transition-colors inline-flex items-center gap-2">
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      <span>{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Menu Categories */}
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Menu Categories</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                {['Biryani', 'Gravies', 'Grill Specials', 'Crispy Chicken', 'Korean Chicken', 'Starters', 'Breads', 'Desserts'].map(cat => (
                  <li key={cat}>
                    <span className="hover:text-orange-400 transition-colors cursor-pointer inline-flex items-center gap-2">
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      <span>{cat}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
              <ul className="space-y-4 text-sm text-gray-400">
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <span>123 Food Street, Anna Nagar,<br />Chennai, Tamil Nadu 600040</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-orange-400 flex-shrink-0" aria-hidden="true" />
                  <span>+91 98765 43210</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-orange-400 flex-shrink-0" aria-hidden="true" />
                  <span>hello@aanandham.com</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <span>Mon – Sun: 7:00 AM – 11:00 PM</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <span>© {new Date().getFullYear()} Aanandham Restaurant. All rights reserved.</span>
            <span className="flex items-center gap-1">
              AI-powered ordering by <span className="text-orange-400 font-semibold ml-1">Vapi</span>
              <span className="mx-2">·</span>
              Crafted with <Heart className="w-4 h-4 text-red-400 fill-red-400 mx-1" aria-hidden="true" /> in Chennai
            </span>
            <div className="flex gap-4">
              <span className="hover:text-gray-300 cursor-pointer transition-colors">Privacy Policy</span>
              <span className="hover:text-gray-300 cursor-pointer transition-colors">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
