import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Menu, X, LayoutDashboard, Sprout, FlaskConical, Store, MessageCircle, LogOut, Bug } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = user ? [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/crop-recommendation', label: 'Crops', icon: Sprout },
    { to: '/fertilizer-recommendation', label: 'Fertilizer', icon: FlaskConical },
    { to: '/disease-detection', label: 'Disease', icon: Bug },
    { to: '/marketplace', label: 'Marketplace', icon: Store },
    { to: '/chat', label: 'AI Chat', icon: MessageCircle },
  ] : [];

  return (
    <nav className="glass-nav fixed top-0 left-0 right-0 z-50" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group" data-testid="navbar-logo">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-105">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-primary tracking-tight">KisanConnect</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} data-testid={`nav-${link.label.toLowerCase().replace(' ', '-')}`}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-[#5C6B68] hover:text-primary hover:bg-primary/5 transition-all duration-200">
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-[#5C6B68]" data-testid="user-name">{user.name}</span>
                <button onClick={handleLogout} data-testid="logout-btn"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-danger hover:bg-danger/5 transition-all">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" data-testid="nav-login" className="px-4 py-2 rounded-xl text-sm font-medium text-[#5C6B68] hover:text-primary transition-all">Login</Link>
                <Link to="/register" data-testid="nav-register" className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary-hover transition-all duration-200">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setOpen(!open)} className="md:hidden p-2" data-testid="mobile-menu-toggle">
            {open ? <X className="w-6 h-6 text-[#1B2624]" /> : <Menu className="w-6 h-6 text-[#1B2624]" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4 border-t border-border mt-2 pt-4 space-y-1" data-testid="mobile-menu">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-[#5C6B68] hover:text-primary hover:bg-primary/5">
                <link.icon className="w-4 h-4" /> {link.label}
              </Link>
            ))}
            {user ? (
              <button onClick={() => { handleLogout(); setOpen(false); }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-danger hover:bg-danger/5 w-full">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link to="/login" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-xl text-sm font-medium text-center text-[#5C6B68] hover:text-primary">Login</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-xl text-sm font-semibold text-center bg-primary text-white">Get Started</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
