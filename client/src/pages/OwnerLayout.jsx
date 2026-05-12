import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UtensilsCrossed } from 'lucide-react';

export default function OwnerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand → Home */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 hover:opacity-80 transition-opacity">
            <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center shadow">
              <UtensilsCrossed className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <div className="font-playfair font-bold text-gray-900 leading-none">Aanandham</div>
              <div className="text-[10px] text-gray-400 font-medium leading-none mt-0.5">Owner Dashboard</div>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            <NavLink to="/dashboard" end id="owner-nav-orders"
              className={({ isActive }) => `px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-orange-500 text-white shadow' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'}`}>
              Live Orders
            </NavLink>
            <NavLink to="/dashboard/menu" id="owner-nav-menu"
              className={({ isActive }) => `px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-orange-500 text-white shadow' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'}`}>
              Menu Manager
            </NavLink>
          </nav>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 border border-green-200 rounded-full">
              <span className="w-2 h-2 rounded-full bg-green-500 live-dot" />
              <span className="text-xs font-bold text-green-700 tracking-wider">LIVE</span>
            </div>
            <span className="text-sm font-medium text-gray-600 hidden sm:block">{user?.name}</span>
            <button id="owner-logout-btn" onClick={handleLogout}
              className="px-3 py-1.5 text-xs font-semibold text-gray-500 border border-gray-200 rounded-full hover:border-red-300 hover:text-red-500 transition-all">
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
