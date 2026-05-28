import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiMap,
  FiUser,
  FiSettings,
  FiFileText,
  FiTarget,
  FiTrendingUp,
  FiChevronLeft,
  FiChevronRight,
  FiBriefcase,
  FiAward,
  FiBookOpen,
  FiZap,
  FiLayers,
  FiArrowRight,
  FiX,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';

const Navbar = ({ isMobile = false, onClose }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Auto-expand on mobile
  useEffect(() => {
    if (isMobile) {
      setIsCollapsed(false);
    }
  }, [isMobile]);

  const navItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: <FiHome className="w-5 h-5" />,
    },
    {
      name: 'Roadmaps',
      path: '/roadmap',
      icon: <FiMap className="w-5 h-5" />,
    },
    {
      name: 'Career Goals',
      path: '/goals',
      icon: <FiTarget className="w-5 h-5" />,
    },
    {
      name: 'Skills',
      path: '/skills',
      icon: <FiAward className="w-5 h-5" />,
    },
    {
      name: 'Learning',
      path: '/learning',
      icon: <FiBookOpen className="w-5 h-5" />,
    },
    {
      name: 'Resume',
      path: '/resume',
      icon: <FiFileText className="w-5 h-5" />,
    },
    {
      name: 'Jobs',
      path: '/jobs',
      icon: <FiBriefcase className="w-5 h-5" />,
    },
    {
      name: 'Analytics',
      path: '/analytics',
      icon: <FiTrendingUp className="w-5 h-5" />,
    },
    {
      name: 'Profile',
      path: '/profile',
      icon: <FiUser className="w-5 h-5" />,
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: <FiSettings className="w-5 h-5" />,
    },
  ];

  const quickActions = [
    {
      name: 'Generate Roadmap',
      action: () => {
        navigate('/roadmap?generate=true');
        if (onClose) onClose();
      },
      icon: <HiOutlineSparkles className="w-5 h-5" />,
      gradient: 'from-indigo-600 to-purple-600',
    },
    {
      name: 'Analyze Resume',
      action: () => {
        navigate('/resume?analyze=true');
        if (onClose) onClose();
      },
      icon: <FiFileText className="w-5 h-5" />,
      gradient: 'from-green-600 to-emerald-600',
    },
    {
      name: 'Skill Assessment',
      action: () => {
        navigate('/skills?assess=true');
        if (onClose) onClose();
      },
      icon: <FiAward className="w-5 h-5" />,
      gradient: 'from-orange-600 to-amber-600',
    },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  // Handle navigation and close mobile menu
  const handleNavigation = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed && !isMobile ? '5rem' : '17rem' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className={`relative bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col h-full ${
        isMobile ? 'w-full' : 'h-[calc(100vh-4rem)] sticky top-16'
      } shadow-xl overflow-y-auto`}
    >
      {/* Mobile Close Button */}
      {isMobile && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors z-10"
          aria-label="Close menu"
        >
          <FiX className="w-5 h-5" />
        </button>
      )}

      {/* Collapse toggle - Hidden on mobile */}
      {!isMobile && (
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`absolute -right-3 top-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full p-2 shadow-lg hover:shadow-xl transition-all z-20 ${
            isCollapsed ? 'rotate-180' : ''
          }`}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <FiChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
        </button>
      )}

      {/* Logo and User Section */}
      <div className="flex-shrink-0 p-5 bg-gradient-to-b from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-900/95">
        {!isCollapsed || isMobile ? (
          <div className="space-y-4">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-md">
                <HiOutlineSparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  CareerAI
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Career Path Architect
                </p>
              </div>
            </div>
            
            {/* User Info */}
            <div className="bg-white dark:bg-gray-800/50 rounded-xl p-3 border border-gray-100 dark:border-gray-800 shadow-sm">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Welcome back,</p>
              <p className="font-semibold text-gray-900 dark:text-white truncate">
                {user?.first_name} {user?.last_name || 'User'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                {user?.email}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-md">
              <HiOutlineSparkles className="w-5 h-5 text-white" />
            </div>
          </div>
        )}
      </div>

      {/* Decorative separator */}
      <div className="px-5">
        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent"></div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
        <div className="space-y-1">
          {(!isCollapsed || isMobile) && (
            <h3 className="px-3 mb-3 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Main Menu
            </h3>
          )}
          
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.path)}
                className={`w-full relative flex items-center ${
                  isCollapsed && !isMobile ? 'justify-center px-2' : 'px-3'
                } py-2.5 rounded-xl transition-all duration-200 group ${
                  active
                    ? 'bg-gradient-to-r from-indigo-50 to-indigo-100 dark:from-indigo-900/30 dark:to-indigo-900/20 text-indigo-700 dark:text-indigo-300 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/70 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
                title={isCollapsed && !isMobile ? item.name : ''}
              >
                {active && !isCollapsed && !isMobile && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute left-0 w-1 h-6 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-r-full"
                    initial={false}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                
                <span className={`${active ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>
                  {item.icon}
                </span>
                
                {(!isCollapsed || isMobile) && (
                  <span className={`ml-3 text-sm flex-1 text-left ${active ? 'font-medium' : ''}`}>
                    {item.name}
                  </span>
                )}

                {active && !isCollapsed && !isMobile && (
                  <span className="w-1.5 h-1.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Actions - Only show when expanded */}
        {(!isCollapsed || isMobile) && (
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
            <h3 className="px-3 mb-3 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Quick Actions
            </h3>
            <div className="space-y-2 px-3">
              {quickActions.map((action) => (
                <motion.button
                  key={action.name}
                  onClick={action.action}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r ${action.gradient} shadow-md hover:shadow-lg transition-all`}
                >
                  <div className="p-1.5 bg-white/20 rounded-lg">
                    {action.icon}
                  </div>
                  <span className="flex-1 text-left">{action.name}</span>
                  <FiArrowRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* AI Assistant - Only show when expanded */}
      {(!isCollapsed || isMobile) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex-shrink-0 p-4 border-t border-gray-200 dark:border-gray-800"
        >
          <button
            onClick={() => handleNavigation('/dashboard')}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl p-4 hover:shadow-xl transition-all"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <HiOutlineSparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-white">
                  AI Assistant
                </p>
                <p className="text-xs text-white/80">
                  Get personalized insights
                </p>
              </div>
              <FiArrowRight className="w-5 h-5 text-white/70 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </motion.div>
      )}

      {/* Collapsed state indicator */}
      {isCollapsed && !isMobile && (
        <div className="flex flex-col items-center py-6 space-y-6">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl flex items-center justify-center">
            <FiUser className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
            title="AI Assistant"
          >
            <HiOutlineSparkles className="w-5 h-5 text-white" />
          </button>
        </div>
      )}
    </motion.aside>
  );
};

export default Navbar;