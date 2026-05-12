import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, ArrowLeft, ArrowRight, Eye, EyeOff, UtensilsCrossed } from 'lucide-react';

const LOGIN_BG = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&q=90';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = e => {
    e.preventDefault();
    setError('');
    if (!form.identifier.trim() || !form.password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    const res = login({ identifier: form.identifier.trim(), password: form.password });
    setLoading(false);
    if (!res.success) { setError(res.error); return; }
    navigate(res.user.role === 'owner' ? '/dashboard' : '/menu');
  };

  return (
    <div className="min-h-screen flex">

      {/* ── LEFT — Food Image Panel ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-end">
        <img
          src={LOGIN_BG}
          alt="Aanandham Restaurant"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />

        {/* content over image */}
        <div className="relative z-10 p-12 text-white">
          <div className="flex items-center gap-2 mb-8">
            <UtensilsCrossed className="w-8 h-8 text-white" aria-hidden="true" />
            <span className="font-playfair font-bold text-2xl">Aanandham</span>
          </div>
          <h2 className="font-playfair text-4xl font-bold leading-tight mb-4">
            Every meal is a<br />
            <span className="text-orange-400">celebration.</span>
          </h2>
          <p className="text-gray-300 text-base leading-relaxed max-w-sm mb-8">
            Authentic South Indian cuisine crafted with love. Order with your voice, savour with your heart.
          </p>
          {/* Mini stats */}
          <div className="flex gap-8">
            {[['20+', 'Menu Items'], ['5★', 'Rating'], ['AI', 'Voice Ordering']].map(([val, label]) => (
              <div key={label}>
                <div className="text-2xl font-black text-orange-400">{val}</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT — Login Form ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 px-6 py-12">
        <div className="w-full max-w-md">

          {/* Mobile brand */}
          <div className="flex lg:hidden items-center gap-2 mb-8 justify-center">
            <UtensilsCrossed className="w-8 h-8 text-orange-500" aria-hidden="true" />
            <span className="font-playfair font-bold text-xl text-gray-900">Aanandham</span>
          </div>

          <div className="mb-8">
            <h1 className="font-playfair text-3xl font-bold text-gray-900 mb-2">Welcome back </h1>
            <p className="text-gray-500 text-sm">Sign in to your account to continue ordering</p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="identifier" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Email or Mobile Number
              </label>
              <div className="relative">
                <input
                  id="identifier" type="text"
                  className="w-full pl-10 pr-4 py-3.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                  placeholder="you@email.com or 9876543210"
                  value={form.identifier}
                  onChange={e => setForm(f => ({ ...f, identifier: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password" type={showPass ? 'text' : 'password'}
                  className="w-full pl-10 pr-12 py-3.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm"
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              id="login-btn" type="submit" disabled={loading}
              className="w-full py-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl shadow hover:shadow-lg transition-all hover:-translate-y-0.5 text-base mt-2"
            >
              <span className="inline-flex items-center justify-center gap-2">
                {loading ? 'Signing in...' : 'Sign In'}
                {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
              </span>
            </button>
          </form>

          <div className="mt-6 flex items-center gap-4 text-xs text-gray-400">
            <div className="flex-1 h-px bg-gray-200" />
            <span>or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-orange-500 font-semibold hover:underline">Create one free</Link>
          </p>
          <div className="text-center mt-3">
            <Link to="/" className="text-xs text-gray-400 hover:text-orange-500 transition-colors inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
