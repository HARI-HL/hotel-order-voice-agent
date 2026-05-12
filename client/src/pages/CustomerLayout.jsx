import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UtensilsCrossed } from 'lucide-react';

export default function CustomerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-orange-50">
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Brand → Home */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <UtensilsCrossed className="w-6 h-6 text-orange-500" aria-hidden="true" />
            <span className="font-playfair font-bold text-xl text-gray-900">Aanandham</span>
          </Link>
          <div className="flex items-center gap-1">
            <NavLink to="/menu" id="nav-menu"
              className={({ isActive }) => `px-4 py-2 rounded-full text-sm font-medium transition-all ${isActive ? 'bg-orange-500 text-white shadow' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'}`}>
              Menu
            </NavLink>
            <NavLink to="/order" id="nav-order"
              className={({ isActive }) => `px-4 py-2 rounded-full text-sm font-medium transition-all ${isActive ? 'bg-orange-500 text-white shadow' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'}`}>
              Place Order
            </NavLink>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-sm">
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name?.split(' ')[0]}</span>
            <button id="logout-btn" onClick={handleLogout}
              className="px-3 py-1.5 text-xs font-semibold text-gray-500 border border-gray-200 rounded-full hover:border-red-300 hover:text-red-500 transition-all">
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
