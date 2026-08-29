import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Building,
  PlusCircle,
  Sparkles,
  TrendingUp,
  FileText,
  ArrowLeftRight,
  FilePlus,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();

  const mainLinks = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Properties Portal', path: '/dashboard/properties', icon: Building },
    { name: 'List Property', path: '/dashboard/add-property', icon: PlusCircle },
  ];

  const aiLinks = [
    { name: 'AI Suite Overview', path: '/dashboard/ai-insights', icon: Sparkles, badge: 'Hub' },
    { name: 'AI Chat Copilot', path: '/dashboard/ai-assistant', icon: MessageSquare },
    { name: 'Investment Analyzer', path: '/dashboard/investment-analyzer', icon: TrendingUp },
    { name: 'Document Analysis', path: '/dashboard/document-analysis', icon: FileText },
    { name: 'Property Compare', path: '/dashboard/compare', icon: ArrowLeftRight },
    { name: 'Description Writer', path: '/dashboard/description-generator', icon: FilePlus },
  ];

  const isAdminOrRegistrar = user && (user.role === 'ADMIN' || user.role === 'REGISTRAR');

  return (
    <aside className="hidden md:flex flex-col w-64 fixed left-0 top-16 bottom-0 glass-nav-dark border-r border-slate-800/80 p-4 space-y-6 overflow-y-auto z-40">
      
      {/* Portfolio & Navigation Section */}
      <div className="space-y-1">
        <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block mb-2">
          Management
        </span>
        {mainLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-xs'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <link.icon className={`h-4 w-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </div>

      {/* AI Intelligence Suite Section */}
      <div className="space-y-1 pt-2 border-t border-slate-800/80">
        <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-purple-400 block mb-2 flex items-center">
          <Sparkles className="h-3 w-3 mr-1 text-purple-400" />
          AI Copilot Intelligence
        </span>
        {aiLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-xs'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <link.icon className={`h-4 w-4 ${isActive ? 'text-purple-300' : 'text-slate-400'}`} />
                <span>{link.name}</span>
              </div>
              {link.badge && (
                <span className="rounded-md bg-purple-500/20 px-1.5 py-0.5 text-[9px] font-extrabold text-purple-300 border border-purple-500/30">
                  {link.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Admin / Registrar Audit Section */}
      {isAdminOrRegistrar && (
        <div className="space-y-1 pt-2 border-t border-slate-800/80">
          <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 block mb-2">
            Verification Officer
          </span>
          <Link
            to="/dashboard/admin"
            className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              location.pathname === '/dashboard/admin'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-xs'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Verification Console</span>
          </Link>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
