import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, ArrowLeft, ArrowRight, Eye, EyeOff, UtensilsCrossed } from 'lucide-react';

const REGISTER_BG = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=90';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = e => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.password) { setError('All fields are required.'); return; }
    if (!form.email.toLowerCase().trim().endsWith('@gmail.com')) { setError('Only Gmail addresses (@gmail.com) are accepted.'); return; }
    if (!/^\d{10}$/.test(form.phone.trim())) { setError('Enter a valid 10-digit mobile number.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    const res = register({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
    setLoading(false);
    if (!res.success) { setError(res.error); return; }
    navigate(res.user.role === 'owner' ? '/dashboard' : '/menu');
  };

  return (
    <div className="min-h-screen flex">

      {/* ── LEFT — Food Image Panel ── */}
      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden flex-col justify-end">
        <img
          src={REGISTER_BG}
          alt="Aanandham Restaurant Food"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

        <div className="relative z-10 p-10 text-white">
          <div className="flex items-center gap-2 mb-6">
            <UtensilsCrossed className="w-8 h-8 text-white" aria-hidden="true" />
            <span className="font-playfair font-bold text-2xl">Aanandham</span>
          </div>
          <h2 className="font-playfair text-3xl font-bold leading-tight mb-3">
            Join thousands who<br />
            <span className="text-orange-400">order smarter.</span>
          </h2>
          <p className="text-gray-300 text-sm leading-relaxed max-w-xs mb-6">
            Sign up once, order forever. Use AI voice ordering, browse live menus, and enjoy fresh meals delivered fast.
          </p>

          {/* Benefits */}
          <div className="space-y-3">
            {[
              'Order with your voice',
              'Access to 20+ menu items',
              'Real-time order tracking',
              'Free to join, always',
            ].map(b => (
              <div key={b} className="flex items-center gap-2 text-sm text-gray-300">
                <span className="text-base">{b.split(' ')[0]}</span>
                <span>{b.slice(b.indexOf(' ') + 1)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT — Register Form ── */}
      <div className="w-full lg:w-7/12 flex items-center justify-center bg-gray-50 px-6 py-10">
        <div className="w-full max-w-lg">

          {/* Mobile brand */}
          <div className="flex lg:hidden items-center gap-2 mb-6 justify-center">
            <UtensilsCrossed className="w-8 h-8 text-orange-500" aria-hidden="true" />
            <span className="font-playfair font-bold text-xl text-gray-900">Aanandham</span>
          </div>

          <div className="mb-7">
            <h1 className="font-playfair text-3xl font-bold text-gray-900 mb-2">Create your account</h1>
            <p className="text-gray-500 text-sm">Join us and start ordering your favourite meals</p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <input
                    id="reg-name" type="text"
                    className="w-full pl-10 pr-4 py-3.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                    placeholder="Ravi Kumar"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-phone" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Mobile Number</label>
                <div className="relative">
                  <input
                    id="reg-phone" type="tel" maxLength={10}
                    className="w-full pl-10 pr-4 py-3.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                    placeholder="10-digit number"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Gmail Address</label>
              <div className="relative">
                <input
                  id="reg-email" type="email"
                  className="w-full pl-10 pr-4 py-3.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                  placeholder="yourname@gmail.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1 pl-1">Only @gmail.com addresses accepted</p>
            </div>

            {/* Password & Confirm */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Password</label>
                <div className="relative">
                  <input
                    id="reg-password" type={showPass ? 'text' : 'password'}
                    className="w-full pl-10 pr-10 py-3.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                    placeholder="Min 6 chars"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  />
                  <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">
                    {showPass ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input
                    id="reg-confirm" type={showConfirm ? 'text' : 'password'}
                    className="w-full pl-10 pr-10 py-3.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                    placeholder="Repeat password"
                    value={form.confirm}
                    onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                  />
                  <button type="button" onClick={() => setShowConfirm(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">
                    {showConfirm ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              id="register-btn" type="submit" disabled={loading}
              className="w-full py-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl shadow hover:shadow-lg transition-all hover:-translate-y-0.5 text-base mt-2"
            >
              <span className="inline-flex items-center justify-center gap-2">
                {loading ? 'Creating account...' : 'Create Account'}
                {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
              </span>
            </button>
          </form>

          <div className="mt-5 flex items-center gap-4 text-xs text-gray-400">
            <div className="flex-1 h-px bg-gray-200" />
            <span>or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-orange-500 font-semibold hover:underline">Sign in</Link>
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
