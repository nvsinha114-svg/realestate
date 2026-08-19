import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { Menu, X, Home, LogOut, Bell, Sparkles, User, HelpCircle } from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Get view title based on pathname
  const getViewTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard Overview';
    if (path.includes('/properties')) return 'Property Listings';
    if (path.includes('/add-property')) return 'List New Property';
    if (path.includes('/ai-insights')) return 'AI Tools Suite';
    if (path.includes('/investment-analyzer')) return 'AI Investment Analysis';
    if (path.includes('/compare')) return 'Compare Properties';
    if (path.includes('/document-analysis')) return 'AI legal Document Analysis';
    if (path.includes('/description-generator')) return 'AI Description Generator';
    if (path.includes('/ai-assistant')) return 'AI Real Estate Copilot';
    if (path.includes('/admin')) return 'Verification Panel';
    return 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Top Header */}
      <header className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b border-gray-150 bg-white px-4 shadow-sm md:px-8">
        <div className="flex items-center space-x-4">
          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl p-1.5 text-gray-500 hover:bg-gray-100 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
              <Home className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">
              Aura<span className="text-primary-600">Real</span>
            </span>
          </Link>
          
          <span className="hidden h-5 w-[1px] bg-gray-200 md:block"></span>
          <span className="hidden text-sm font-semibold text-gray-600 md:block">{getViewTitle()}</span>
        </div>

        {/* User context buttons */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Credits Active</span>
          </div>

          <button className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-500">
            <Bell className="h-5 w-5" />
          </button>

          <div className="flex items-center space-x-2 border-l border-gray-200 pl-4">
            <img
              className="h-8 w-8 rounded-full border border-gray-150 object-cover"
              src={user?.avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}
              alt="Profile"
            />
            <span className="hidden text-xs text-gray-400 md:block">
              Role: <span className="font-semibold text-gray-800">{user?.role}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex pt-16">
        {/* Sidebar wrapper */}
        <Sidebar />

        {/* Mobile menu overlays */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div className="w-64 h-full bg-white pt-20 px-4 flex flex-col justify-between">
              <div className="space-y-2">
                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-4 font-semibold hover:bg-gray-50 rounded-xl">Dashboard</Link>
                <Link to="/dashboard/properties" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-4 hover:bg-gray-50 rounded-xl">Properties</Link>
                <Link to="/dashboard/add-property" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-4 hover:bg-gray-50 rounded-xl">Add Property</Link>
                <Link to="/dashboard/ai-insights" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-4 hover:bg-gray-50 rounded-xl text-primary-600 font-semibold">AI Tools</Link>
                <Link to="/dashboard/ai-assistant" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-4 hover:bg-gray-50 rounded-xl">Chat Assistant</Link>
              </div>
              <div className="border-t border-gray-100 py-4">
                <button onClick={handleLogout} className="flex w-full items-center py-2.5 px-4 text-red-600 rounded-xl hover:bg-red-50">
                  <LogOut className="mr-3 h-5 w-5" /> Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content View Container */}
        <main className="flex-1 px-4 py-8 md:pl-72 md:pr-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
