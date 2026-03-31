import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Mail, Lock, Eye, EyeOff, User, Phone, MapPin } from 'lucide-react';

function formatApiErrorDetail(detail) {
  if (detail == null) return 'Something went wrong. Please try again.';
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map(e => (e && typeof e.msg === 'string' ? e.msg : JSON.stringify(e))).filter(Boolean).join(' ');
  if (detail && typeof detail.msg === 'string') return detail.msg;
  return String(detail);
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', location: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.phone, form.location);
      navigate('/dashboard');
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'Your full name', required: true },
    { key: 'email', label: 'Email', icon: Mail, type: 'email', placeholder: 'you@example.com', required: true },
    { key: 'phone', label: 'Phone (Optional)', icon: Phone, type: 'tel', placeholder: '+91 XXXXX XXXXX', required: false },
    { key: 'location', label: 'Location (Optional)', icon: MapPin, type: 'text', placeholder: 'State or District', required: false },
  ];

  return (
    <div className="min-h-screen bg-background flex" data-testid="register-page">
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
              Join the community of smart farmers transforming agriculture with technology.
            </p>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 pt-24">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-primary">KisanConnect</span>
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#1B2624]">Create account</h1>
          <p className="mt-2 text-[#5C6B68] font-medium">Start your smart farming journey today</p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-medium" data-testid="register-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" data-testid="register-form">
            {fields.map(f => (
              <div key={f.key}>
                <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">{f.label}</label>
                <div className="relative">
                  <f.icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6B68]" />
                  <input type={f.type} value={form[f.key]} onChange={handleChange(f.key)} required={f.required}
                    data-testid={`register-${f.key}-input`}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-white text-[#1B2624] text-sm font-medium placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    placeholder={f.placeholder} />
                </div>
              </div>
            ))}
            <div>
              <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6B68]" />
                <input type={showPass ? "text" : "password"} value={form.password} onChange={handleChange('password')} required
                  data-testid="register-password-input"
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-border bg-white text-[#1B2624] text-sm font-medium placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="Min. 6 characters" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5C6B68]">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} data-testid="register-submit-button"
              className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#5C6B68] font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline" data-testid="goto-login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
