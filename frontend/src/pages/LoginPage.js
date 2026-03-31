import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Mail, Lock, Eye, EyeOff } from 'lucide-react';

function formatApiErrorDetail(detail) {
  if (detail == null) return 'Something went wrong. Please try again.';
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map(e => (e && typeof e.msg === 'string' ? e.msg : JSON.stringify(e))).filter(Boolean).join(' ');
  if (detail && typeof detail.msg === 'string') return detail.msg;
  return String(detail);
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex" data-testid="login-page">
      {/* Left visual */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img src="https://images.unsplash.com/photo-1683184771847-40a6d5dc4be6?crop=entropy&cs=srgb&fm=jpg&q=85" alt="Farm" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081C15]/80 to-transparent flex items-end p-16">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-2xl text-white">KisanConnect</span>
            </div>
            <p className="text-white/80 text-lg font-medium max-w-md leading-relaxed">
              "Smart farming starts with smart decisions. Let AI be your field partner."
            </p>
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 pt-24">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-primary">KisanConnect</span>
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#1B2624]">Welcome back</h1>
          <p className="mt-2 text-[#5C6B68] font-medium">Sign in to access your farm dashboard</p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-medium" data-testid="login-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" data-testid="login-form">
            <div>
              <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#5C6B68]" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  data-testid="login-email-input"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-white text-[#1B2624] text-sm font-medium placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#5C6B68]" />
                <input type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} required
                  data-testid="login-password-input"
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-border bg-white text-[#1B2624] text-sm font-medium placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="Enter your password" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5C6B68]">
                  {showPass ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} data-testid="login-submit-button"
              className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#5C6B68] font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline" data-testid="goto-register">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
