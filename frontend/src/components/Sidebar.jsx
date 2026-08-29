import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Building,
  PlusCircle,
  Sparkles,
  TrendingUp,
  ArrowLeftRight,
  FileText,
  FilePlus,
  MessageSquare,
  ShieldAlert,
  LogOut,
  Home
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Properties Portal', path: '/dashboard/properties', icon: Building },
    { name: 'Add Property', path: '/dashboard/add-property', icon: PlusCircle },
    { name: 'AI Suite Overview', path: '/dashboard/ai-insights', icon: Sparkles },
    { name: 'Investment Analyzer', path: '/dashboard/investment-analyzer', icon: TrendingUp },
    { name: 'Compare Properties', path: '/dashboard/compare', icon: ArrowLeftRight },
    { name: 'Document Analysis', path: '/dashboard/document-analysis', icon: FileText },
    { name: 'Description Writer', path: '/dashboard/description-generator', icon: FilePlus },
    { name: 'AI Chat Copilot', path: '/dashboard/ai-assistant', icon: MessageSquare }
  ];

  const isAdmin = user && (user.role === 'ADMIN' || user.role === 'REGISTRAR');

  return (
    <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-64 border-r border-slate-200/80 bg-white pt-16 md:block">
      <div className="flex h-full flex-col justify-between p-3.5">
        {/* Nav Items */}
        <div className="space-y-1 overflow-y-auto pr-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === '/dashboard'}
              className={({ isActive }) =>
                `flex items-center rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-50 text-primary-600 font-bold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <item.icon className="mr-3 h-4 w-4 shrink-0" />
              {item.name}
            </NavLink>
          ))}

          {isAdmin && (
            <NavLink
              to="/dashboard/admin"
              className={({ isActive }) =>
                `flex items-center rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all mt-3 border-t border-slate-100 pt-3 ${
                  isActive
                    ? 'bg-amber-50 text-amber-700'
                    : 'text-amber-700 hover:bg-amber-50/60'
                }`
              }
            >
              <ShieldAlert className="mr-3 h-4 w-4 shrink-0 text-amber-500" />
              Verification (Admin)
            </NavLink>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="border-t border-slate-100 pt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex w-full items-center rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            <Home className="mr-3 h-4 w-4 text-slate-400" />
            Back to Marketplace
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center rounded-xl px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="mr-3 h-4 w-4 text-rose-400" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
