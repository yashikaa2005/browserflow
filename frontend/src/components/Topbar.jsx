import { useAuth } from '../context/AuthContext';
import { Menu, LogOut, Bell } from 'lucide-react';

export const Topbar = ({ onMenuClick }) => {
  const { logout, user } = useAuth();
  
  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-6 bg-gray-900 border-b border-gray-800">
      <div className="flex items-center flex-1">
        <button 
          onClick={onMenuClick}
          className="md:hidden mr-4 text-gray-400 hover:text-gray-100"
        >
          <Menu className="w-6 h-6" />
        </button>
        {/* Can put breadcrumbs or search here later */}
      </div>

      <div className="flex items-center space-x-4">
        <button className="text-gray-400 hover:text-gray-100 relative">
          <Bell className="w-5 h-5" />
          {/* Notification dot placeholder */}
          <span className="absolute top-0 right-0 w-2 h-2 bg-blue-500 rounded-full border-2 border-gray-900"></span>
        </button>
        
        <div className="hidden md:flex items-center space-x-2 mr-2">
          <span className="text-sm font-medium text-gray-300">
            {user?.name || user?.email?.split('@')[0] || 'User'}
          </span>
        </div>

        <button 
          onClick={logout} 
          className="flex items-center text-sm text-gray-400 hover:text-red-400 transition-colors"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
