// Navbar Component
// Top navigation bar with menu, notifications, and user menu
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Bell, User, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import NotificationPanel from './NotificationPanel';

export function Navbar({ onMenuClick }) {
  // Get user data and logout function from auth context
  const { user, logout } = useAuth();
  
  // Get unread notification count
  const { unreadCount } = useNotification();
  
  // State for showing/hiding notifications panel
  const [showNotifications, setShowNotifications] = useState(false);
  
  // State for showing/hiding user menu dropdown
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Handle logout button click
  const handleLogout = async () => {
    await logout();
  };

  // Handle notification bell click
  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
  };

  // Handle user menu click
  const handleUserMenuClick = () => {
    setShowUserMenu(!showUserMenu);
  };

  // Close notification panel
  const handleCloseNotifications = () => {
    setShowNotifications(false);
  };

  // Close user menu
  const handleCloseUserMenu = () => {
    setShowUserMenu(false);
  };

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Left Side - Mobile menu button */}
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Logo for mobile - visible only on small screens */}
          <div className="lg:hidden flex items-center">
            <span className="text-xl font-bold text-indigo-600">SecureLife</span>
          </div>

          {/* Search Bar - hidden on mobile */}
          <div className="hidden md:flex flex-1 max-w-md">
            <div className="w-full">
              <input
                type="search"
                placeholder="Search..."
                className="w-full px-4 py-2 text-sm bg-gray-100 border border-transparent rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Right Side - Notifications and User Menu */}
          <div className="flex items-center gap-4">
            
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={handleNotificationClick}
                className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
              >
                <Bell className="h-6 w-6" />
                
                {/* Unread Badge - only show if there are unread notifications */}
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 h-5 w-5 flex items-center justify-center text-xs font-bold text-white bg-red-500 rounded-full">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Panel - show/hide based on state */}
              {showNotifications && (
                <NotificationPanel onClose={handleCloseNotifications} />
              )}
            </div>

            {/* User Menu Dropdown */}
            <div className="relative">
              
              {/* User Menu Button */}
              <button
                onClick={handleUserMenuClick}
                className="flex items-center gap-2 p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {/* User Avatar */}
                <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
                
                {/* User Name - hidden on very small screens */}
                <span className="hidden sm:block text-sm font-medium">
                  {user?.name}
                </span>
                
                {/* Dropdown Arrow */}
                <ChevronDown className="h-4 w-4 hidden sm:block" />
              </button>

              {/* User Menu Dropdown - show/hide based on state */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                  
                  {/* User Info Section */}
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">
                      {user?.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user?.email}
                    </p>
                    {/* Role Badge */}
                    <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full">
                      {user?.role}
                    </span>
                  </div>
                  
                  {/* Profile Link */}
                  <Link
                    to="/profile"
                    onClick={handleCloseUserMenu}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Profile Settings
                  </Link>
                  
                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
