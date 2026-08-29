import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import PageBackground from '../components/ui/PageBackground';
import { Menu, X, Home, LogOut, Bell, Sparkles } from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getViewTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard Overview';
    if (path.includes('/properties')) return 'Properties Portal';
    if (path.includes('/add-property')) return 'List New Property';
    if (path.includes('/ai-insights')) return 'AI Suite Overview';
    if (path.includes('/investment-analyzer')) return 'Investment Analyzer';
    if (path.includes('/compare')) return 'Compare Properties';
    if (path.includes('/document-analysis')) return 'Document Analysis';
    if (path.includes('/description-generator')) return 'Description Writer';
    if (path.includes('/ai-assistant')) return 'AI Chat Copilot';
    if (path.includes('/admin')) return 'Verification Panel';
    return 'Dashboard';
  };

  const isAiPage = location.pathname.includes('/ai-') || location.pathname.includes('/investment-') || location.pathname.includes('/document-');

  return (
    <PageBackground variant={isAiPage ? 'ai' : 'default'}>
      {/* Top Header */}
      <header className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200/80 glass-nav px-4 shadow-soft sm:px-8">
        <div className="flex items-center space-x-4">
          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Link to="/" className="flex items-center space-x-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-xs">
              <Home className="h-5 w-5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Aura<span className="text-primary-600">Real</span>
            </span>
          </Link>

          <span className="hidden h-5 w-[1px] bg-slate-200 md:block"></span>
          <span className="hidden text-xs font-bold text-slate-600 md:block">{getViewTitle()}</span>
        </div>

        {/* User Context & Info */}
        <div className="flex items-center space-x-3">
          <div className="hidden sm:flex items-center space-x-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700 border border-primary-100">
            <Sparkles className="h-3.5 w-3.5 text-primary-500" />
            <span>AI Credits Active</span>
          </div>

          <div className="flex items-center space-x-2 border-l border-slate-200 pl-3">
            <img
              className="h-8 w-8 rounded-xl border border-slate-200 object-cover"
              src={user?.avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}
              alt="Profile"
            />
            <span className="hidden text-xs text-slate-400 md:block font-medium">
              Role: <span className="font-bold text-slate-800">{user?.role || 'USER'}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex pt-16">
        <Sidebar />

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-30 bg-black/30 md:hidden animate-fadeIn" onClick={() => setMobileMenuOpen(false)}>
            <div className="w-64 h-full bg-white pt-20 px-4 flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
              <div className="space-y-1 text-xs font-semibold">
                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-3.5 hover:bg-slate-50 rounded-xl text-slate-800 font-bold">Dashboard</Link>
                <Link to="/dashboard/properties" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-3.5 hover:bg-slate-50 rounded-xl text-slate-700">Properties Portal</Link>
                <Link to="/dashboard/add-property" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-3.5 hover:bg-slate-50 rounded-xl text-slate-700">Add Property</Link>
                <Link to="/dashboard/ai-insights" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-3.5 hover:bg-slate-50 rounded-xl text-primary-600 font-bold">AI Tools</Link>
                <Link to="/dashboard/ai-assistant" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 px-3.5 hover:bg-slate-50 rounded-xl text-slate-700">Chat Assistant</Link>
              </div>
              <div className="border-t border-slate-100 py-4">
                <button onClick={handleLogout} className="flex w-full items-center py-2.5 px-3.5 text-rose-600 rounded-xl hover:bg-rose-50 text-xs font-bold">
                  <LogOut className="mr-3 h-4 w-4" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Outlet Container */}
        <main className="flex-1 px-4 py-8 md:pl-72 md:pr-8">
          <Outlet />
        </main>
      </div>
    </PageBackground>
  );
};

export default DashboardLayout;
