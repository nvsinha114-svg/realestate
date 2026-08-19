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
    { name: 'Properties', path: '/dashboard/properties', icon: Building },
    { name: 'Add Property', path: '/dashboard/add-property', icon: PlusCircle },
    { name: 'AI Insights', path: '/dashboard/ai-insights', icon: Sparkles },
    { name: 'Investment Analyzer', path: '/dashboard/investment-analyzer', icon: TrendingUp },
    { name: 'Compare Properties', path: '/dashboard/compare', icon: ArrowLeftRight },
    { name: 'Document Analysis', path: '/dashboard/document-analysis', icon: FileText },
    { name: 'Description Generator', path: '/dashboard/description-generator', icon: FilePlus },
    { name: 'AI Assistant', path: '/dashboard/ai-assistant', icon: MessageSquare }
  ];

  // If user is ADMIN or REGISTRAR, show verification panel
  const isAdmin = user && (user.role === 'ADMIN' || user.role === 'REGISTRAR');

  return (
    <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-64 border-r border-gray-150 bg-white pt-16 md:block">
      <div className="flex h-full flex-col justify-between px-3 py-4">
        {/* Navigation List */}
        <div className="space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === '/dashboard'}
              className={({ isActive }) => 
                `flex items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-primary-50 text-primary-600 font-semibold' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <item.icon className="mr-3 h-5 w-5 shrink-0" />
              {item.name}
            </NavLink>
          ))}

          {isAdmin && (
            <NavLink
              to="/dashboard/admin"
              className={({ isActive }) => 
                `flex items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-all mt-4 border-t border-gray-100 pt-4 ${
                  isActive 
                    ? 'bg-amber-50 text-amber-600 font-semibold' 
                    : 'text-amber-700 hover:bg-amber-50/50'
                }`
              }
            >
              <ShieldAlert className="mr-3 h-5 w-5 shrink-0 text-amber-500" />
              Verification (Admin)
            </NavLink>
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-gray-100 pt-4 space-y-2">
          <button
            onClick={() => navigate('/')}
            className="flex w-full items-center rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          >
            <Home className="mr-3 h-5 w-5 text-gray-400" />
            Back to Home
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="mr-3 h-5 w-5 text-red-500" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
