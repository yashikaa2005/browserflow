import { NavLink, Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { LayoutDashboard, Compass, Settings as SettingsIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user } = useAuth();
  const navLinks = [
    { name: 'Dashboard', path: ROUTES.PROTECTED.DASHBOARD, icon: LayoutDashboard },
  ];

  return (
    <aside
      className={`fixed md:static inset-y-0 left-0 z-30 w-64 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 ease-in-out flex flex-col ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-800">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center font-bold text-white shadow-lg">
            BF
          </div>
          <span className="text-lg font-bold tracking-tight">BrowserFlow</span>
        </div>
        <button 
          className="md:hidden text-gray-400 hover:text-gray-100"
          onClick={() => setIsOpen(false)}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navLinks.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={() => setIsOpen(false)}
            className={({ isActive }) =>
              `flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                isActive
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* User profile section */}
      <div className="p-4 border-t border-gray-800">
        <Link 
          to={ROUTES.PROTECTED.SETTINGS} 
          onClick={() => setIsOpen(false)}
          className="flex items-center space-x-3 cursor-pointer p-2 rounded-md hover:bg-gray-800/50 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
            <span className="text-sm font-medium text-blue-400">
              {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-100 truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-gray-500 truncate">Settings</p>
          </div>
        </Link>
      </div>
    </aside>
  );
};
