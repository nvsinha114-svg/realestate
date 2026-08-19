import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Sparkles, LogOut, LayoutDashboard, User, Bell, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between">
          <div className="flex items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-200">
                <Home className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">
                Aura<span className="text-primary-600">Real</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:ml-10 md:flex md:space-x-8">
              <Link to="/properties" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-primary-600">
                Properties
              </Link>
              <Link to="/ai-insights" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-primary-600">
                <Sparkles className="mr-1.5 h-4 w-4 text-primary-500" />
                AI Tools
              </Link>
              <Link to="/compare" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-primary-600">
                Compare
              </Link>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {/* Notifications */}
                <div className="relative">
                  <button 
                    onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                    className="rounded-full p-1.5 text-gray-400 hover:bg-gray-50 hover:text-gray-500"
                  >
                    <Bell className="h-6 w-6" />
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-xl border border-gray-100 bg-white p-4 shadow-lg ring-1 ring-black/5">
                      <h4 className="font-semibold text-gray-900">Notifications</h4>
                      <div className="mt-2 divide-y divide-gray-50 text-sm">
                        <div className="py-2.5">
                          <p className="text-gray-800">Your property 'Green Valley Villa' has been reviewed by Registrar.</p>
                          <span className="text-xs text-gray-400">Just now</span>
                        </div>
                        <div className="py-2.5">
                          <p className="text-gray-800">AI analysis completed for your uploaded lease agreement document.</p>
                          <span className="text-xs text-gray-400">2 hours ago</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                    className="flex items-center space-x-2 rounded-full p-1 focus:outline-none"
                  >
                    <img
                      className="h-8 w-8 rounded-full border border-gray-100 object-cover"
                      src={user.avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}
                      alt="User avatar"
                    />
                    <span className="hidden text-sm font-medium text-gray-700 md:block">{user.username}</span>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl border border-gray-100 bg-white py-1 shadow-lg ring-1 ring-black/5">
                      <div className="border-b border-gray-50 px-4 py-2 text-xs text-gray-500">
                        Logged in as <span className="font-semibold text-gray-900 block">{user.email}</span>
                      </div>
                      <Link
                        to="/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <LayoutDashboard className="mr-2 h-4 w-4 text-gray-400" />
                        Dashboard
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50/50"
                      >
                        <LogOut className="mr-2 h-4 w-4 text-red-400" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden items-center space-x-4 md:flex">
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-primary-600">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700"
                >
                  Create Account
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <div className="flex md:hidden">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="rounded-xl p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-500"
              >
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-2 py-3 space-y-1 md:hidden">
          <Link
            to="/properties"
            onClick={() => setMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50"
          >
            Properties
          </Link>
          <Link
            to="/ai-insights"
            onClick={() => setMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50"
          >
            AI Tools
          </Link>
          <Link
            to="/compare"
            onClick={() => setMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50"
          >
            Compare
          </Link>
          {!user && (
            <div className="border-t border-gray-100 pt-4 px-3 flex flex-col space-y-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="text-center text-sm font-medium text-gray-600 py-2 border border-gray-200 rounded-xl"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="text-center rounded-xl bg-primary-600 py-2 text-sm font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
