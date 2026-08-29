import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  Sparkles,
  Building,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Bell,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const navLinks = [
    { name: 'Marketplace', path: '/properties' },
    { name: 'AI Suite', path: '/dashboard/ai-insights', badge: 'AI' },
    { name: 'Copilot', path: '/dashboard/ai-assistant' },
    { name: 'Dashboard', path: '/dashboard' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-nav-dark shadow-soft">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-glow-cyan">
            <Home className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-100">
            Aura<span className="text-cyan-400">Real</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1 rounded-full border border-slate-700/50 bg-navy-900/60 p-1 backdrop-blur-md">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`relative px-4 py-1.5 text-xs font-bold transition-all rounded-full ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-xs'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                }`}
              >
                <span className="flex items-center space-x-1">
                  <span>{link.name}</span>
                  {link.badge && (
                    <span className="rounded-full bg-purple-500/20 px-1.5 py-0.2 text-[9px] font-extrabold text-purple-300 border border-purple-500/30">
                      {link.badge}
                    </span>
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center space-x-3">
          {/* Notification Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/60 bg-navy-900/80 text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-400 ring-2 ring-navy-950"></span>
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl glass-card-dark p-3 shadow-soft-lg border border-slate-700/60 animate-scaleIn z-50 text-xs">
                <div className="flex items-center justify-between border-b border-slate-700/50 pb-2 mb-2">
                  <span className="font-bold text-slate-200">System Notifications</span>
                  <span className="text-[10px] text-cyan-400 font-semibold">Live</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-start space-x-2 rounded-xl bg-slate-800/50 p-2 border border-slate-700/30">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-200 text-[11px]">AI Service Engine Ready</p>
                      <p className="text-[10px] text-slate-400">Gemini LLM model connected.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile / Auth State */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2 rounded-xl border border-slate-700/60 bg-navy-900/80 p-1.5 pr-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition"
              >
                <img
                  src={user.avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}
                  alt="Profile"
                  className="h-7 w-7 rounded-lg object-cover border border-slate-700"
                />
                <span className="max-w-[100px] truncate">{user.username}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl glass-card-dark p-2 shadow-soft-lg border border-slate-700/60 animate-scaleIn z-50 text-xs font-semibold space-y-1">
                  <Link
                    to="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center space-x-2 rounded-xl px-3 py-2 text-slate-300 hover:bg-slate-800/80 hover:text-white transition"
                  >
                    <Building className="h-4 w-4 text-cyan-400" />
                    <span>My Dashboard</span>
                  </Link>
                  <Link
                    to="/dashboard/ai-insights"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center space-x-2 rounded-xl px-3 py-2 text-slate-300 hover:bg-slate-800/80 hover:text-white transition"
                  >
                    <Sparkles className="h-4 w-4 text-purple-400" />
                    <span>AI Copilot Suite</span>
                  </Link>
                  <div className="border-t border-slate-700/50 my-1"></div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-2 rounded-xl px-3 py-2 text-rose-400 hover:bg-rose-500/10 transition"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link to="/login" className="btn-dark-glass py-2 px-4 text-xs font-bold">
                Sign In
              </Link>
              <Link to="/register" className="btn-cyan py-2 px-4 text-xs font-bold">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-xl border border-slate-700/60 bg-navy-900/80 p-2 text-slate-400 hover:text-slate-100 sm:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-800/80 glass-nav-dark px-4 py-4 sm:hidden animate-fadeIn space-y-3">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800/60 hover:text-white"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-3">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 py-2.5 text-xs font-bold text-rose-400"
              >
                <LogOut className="mr-2 h-4 w-4" /> Sign Out
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn-dark-glass text-center py-2 text-xs">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="btn-cyan text-center py-2 text-xs">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
