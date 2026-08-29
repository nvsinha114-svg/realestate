import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Sparkles, LogOut, LayoutDashboard, Bell, Menu, X, Layers, User, ChevronDown } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-100 glass-nav shadow-soft">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          
          {/* Logo & Main Nav */}
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-200 group-hover:scale-105 transition-transform duration-200">
                <Home className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                Aura<span className="text-primary-600">Real</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex md:items-center md:space-x-1">
              <Link
                to="/properties"
                className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive('/properties')
                    ? 'text-primary-600 bg-primary-50/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Properties
              </Link>
              <Link
                to="/ai-insights"
                className={`relative flex items-center px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive('/ai-insights')
                    ? 'text-primary-600 bg-primary-50/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Sparkles className="mr-1.5 h-4 w-4 text-primary-500" />
                AI Tools
              </Link>
              <Link
                to="/compare"
                className={`relative flex items-center px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive('/compare')
                    ? 'text-primary-600 bg-primary-50/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Layers className="mr-1.5 h-4 w-4 text-slate-400" />
                Compare
              </Link>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {user ? (
              <>
                {/* Dashboard Quick Access */}
                <Link
                  to="/dashboard"
                  className="hidden sm:inline-flex items-center rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                >
                  <LayoutDashboard className="mr-1.5 h-4 w-4 text-slate-500" />
                  Dashboard
                </Link>

                {/* Notifications Drawer */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifOpen(!notifOpen);
                      setProfileOpen(false);
                    }}
                    className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition"
                    aria-label="Notifications"
                  >
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary-600 ring-2 ring-white"></span>
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-2xl border border-slate-100 bg-white p-4 shadow-soft-lg ring-1 ring-black/5 animate-scaleIn">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                        <h4 className="font-bold text-slate-900 text-sm">Notifications</h4>
                        <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">2 New</span>
                      </div>
                      <div className="mt-2 divide-y divide-slate-50 text-xs">
                        <div className="py-2.5 space-y-1">
                          <p className="text-slate-800 font-medium">Your property 'Green Valley Villa' status was updated by Registrar.</p>
                          <span className="text-[10px] text-slate-400">Just now</span>
                        </div>
                        <div className="py-2.5 space-y-1">
                          <p className="text-slate-800 font-medium">AI analysis completed for uploaded deed certificate.</p>
                          <span className="text-[10px] text-slate-400">2 hours ago</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* User Profile Menu */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setProfileOpen(!profileOpen);
                      setNotifOpen(false);
                    }}
                    className="flex items-center space-x-2 rounded-xl p-1.5 hover:bg-slate-100 transition focus:outline-none"
                  >
                    <img
                      className="h-8 w-8 rounded-xl border border-slate-200 object-cover"
                      src={user.avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}
                      alt="User avatar"
                    />
                    <span className="hidden text-sm font-semibold text-slate-700 md:block">{user.username}</span>
                    <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 md:block" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-52 origin-top-right rounded-2xl border border-slate-100 bg-white py-2 shadow-soft-lg ring-1 ring-black/5 animate-scaleIn">
                      <div className="border-b border-slate-100 px-4 py-2.5">
                        <span className="block text-xs font-medium text-slate-400">Signed in as</span>
                        <span className="font-bold text-xs text-slate-900 block truncate">{user.email}</span>
                      </div>

                      <Link
                        to="/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                      >
                        <LayoutDashboard className="mr-2.5 h-4 w-4 text-slate-400" />
                        Dashboard Overview
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50/50 transition border-t border-slate-100 mt-1"
                      >
                        <LogOut className="mr-2.5 h-4 w-4 text-rose-400" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden items-center space-x-3 md:flex">
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-primary shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <div className="flex md:hidden">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 transition"
              >
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 space-y-2 md:hidden animate-fadeIn">
          <Link
            to="/properties"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Properties Portal
          </Link>
          <Link
            to="/ai-insights"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            AI Suite Tools
          </Link>
          <Link
            to="/compare"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Compare Properties
          </Link>
          {!user && (
            <div className="border-t border-slate-100 pt-3 flex flex-col space-y-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="btn-secondary text-center"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="btn-primary text-center"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
