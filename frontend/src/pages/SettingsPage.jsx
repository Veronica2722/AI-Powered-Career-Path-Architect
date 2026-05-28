import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  FiUser,
  FiLock,
  FiSave,
  FiLogOut,
  FiEye,
  FiEyeOff,
  FiAlertCircle,
  FiCheckCircle,
  FiSettings,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

// Schema for profile settings (only fields from auth)
const profileSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
});

// Schema for password change
const passwordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirm_password: z.string(),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});

const SettingsPage = () => {
  const { user, updateProfile, changePassword, logout, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Profile form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfile,
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
    },
  });

  // Password form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  // Update form when user data loads
  useEffect(() => {
    if (user) {
      resetProfile({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
      });
    }
  }, [user, resetProfile]);

  const handleProfileUpdate = async (data) => {
    try {
      setIsLoading(true);
      await updateProfile(data);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordUpdate = async (data) => {
    try {
      setIsLoading(true);
      await changePassword({
        old_password: data.current_password,
        new_password: data.new_password,
        confirm_password: data.confirm_password,
      });
      resetPassword();
      toast.success('Password updated successfully');
    } catch (error) {
      toast.error('Failed to update password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
  };

  const tabs = [
    { 
      id: 'profile', 
      label: 'Profile', 
      icon: FiUser,
      description: 'Update your name and email'
    },
    { 
      id: 'security', 
      label: 'Security', 
      icon: FiLock,
      description: 'Change your password'
    },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LoadingSpinner fullScreen text="Loading settings..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Header with Gradient */}
          <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl shadow-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            
            <div className="relative">
              <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm mb-4">
                <FiSettings className="w-4 h-4 mr-2" />
                Account Settings
              </div>
              
              <h1 className="text-3xl md:text-4xl font-bold mb-4">
                Account Settings
              </h1>
              
              <p className="text-white/80 max-w-2xl">
                Manage your account information and security
              </p>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar - Simple Tabs */}
            <div className="lg:w-80">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 sticky top-24">
                <div className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-start space-x-4 p-4 rounded-xl transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border-l-4 border-indigo-600'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                        }`}
                      >
                        <div className={`p-2 rounded-lg ${
                          isActive 
                            ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 text-left">
                          <p className={`font-medium ${
                            isActive 
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : 'text-gray-900 dark:text-white'
                          }`}>
                            {tab.label}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {tab.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Logout Button */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors group"
                  >
                    <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg group-hover:bg-red-100 dark:group-hover:bg-red-900/30">
                      <FiLogOut className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-red-600 dark:group-hover:text-red-400" />
                    </div>
                    <span className="font-medium group-hover:text-red-600 dark:group-hover:text-red-400">Sign Out</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
                >
                  {/* Profile Settings */}
                  {activeTab === 'profile' && (
                    <div className="p-8">
                      <div className="flex items-center space-x-4 mb-8">
                        <div className="p-3 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl">
                          <FiUser className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Profile Settings
                          </h2>
                          <p className="text-gray-600 dark:text-gray-400">
                            Update your name and email address
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handleProfileSubmit(handleProfileUpdate)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                              First Name <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              {...registerProfile('first_name')}
                              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                              placeholder="John"
                            />
                            {profileErrors.first_name && (
                              <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
                                <FiAlertCircle className="w-4 h-4 mr-1" />
                                {profileErrors.first_name.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                              Last Name <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              {...registerProfile('last_name')}
                              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                              placeholder="Doe"
                            />
                            {profileErrors.last_name && (
                              <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
                                <FiAlertCircle className="w-4 h-4 mr-1" />
                                {profileErrors.last_name.message}
                              </p>
                            )}
                          </div>

                          <div className="md:col-span-2 space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                              Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="email"
                              {...registerProfile('email')}
                              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                              placeholder="john@example.com"
                            />
                            {profileErrors.email && (
                              <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
                                <FiAlertCircle className="w-4 h-4 mr-1" />
                                {profileErrors.email.message}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
                          <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isLoading ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                Saving...
                              </>
                            ) : (
                              <>
                                <FiSave className="w-4 h-4 mr-2" />
                                Save Changes
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Security Settings - Password Change */}
                  {activeTab === 'security' && (
                    <div className="p-8">
                      <div className="flex items-center space-x-4 mb-8">
                        <div className="p-3 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl">
                          <FiLock className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Security Settings
                          </h2>
                          <p className="text-gray-600 dark:text-gray-400">
                            Change your password
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handlePasswordSubmit(handlePasswordUpdate)} className="space-y-6">
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                              Current Password
                            </label>
                            <div className="relative">
                              <input
                                type={showPassword.current ? 'text' : 'password'}
                                {...registerPassword('current_password')}
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all pr-12"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                              >
                                {showPassword.current ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                              </button>
                            </div>
                            {passwordErrors.current_password && (
                              <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
                                <FiAlertCircle className="w-4 h-4 mr-1" />
                                {passwordErrors.current_password.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                              New Password
                            </label>
                            <div className="relative">
                              <input
                                type={showPassword.new ? 'text' : 'password'}
                                {...registerPassword('new_password')}
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all pr-12"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                              >
                                {showPassword.new ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                              </button>
                            </div>
                            {passwordErrors.new_password && (
                              <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
                                <FiAlertCircle className="w-4 h-4 mr-1" />
                                {passwordErrors.new_password.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                              Confirm New Password
                            </label>
                            <div className="relative">
                              <input
                                type={showPassword.confirm ? 'text' : 'password'}
                                {...registerPassword('confirm_password')}
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all pr-12"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                              >
                                {showPassword.confirm ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                              </button>
                            </div>
                            {passwordErrors.confirm_password && (
                              <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
                                <FiAlertCircle className="w-4 h-4 mr-1" />
                                {passwordErrors.confirm_password.message}
                              </p>
                            )}
                          </div>

                          {/* Password Requirements */}
                          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Password Requirements:
                            </p>
                            <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                              <li className="flex items-center">
                                <FiCheckCircle className="w-3 h-3 text-green-500 mr-2" />
                                At least 8 characters long
                              </li>
                              <li className="flex items-center">
                                <FiCheckCircle className="w-3 h-3 text-green-500 mr-2" />
                                Contains at least one uppercase letter
                              </li>
                              <li className="flex items-center">
                                <FiCheckCircle className="w-3 h-3 text-green-500 mr-2" />
                                Contains at least one lowercase letter
                              </li>
                              <li className="flex items-center">
                                <FiCheckCircle className="w-3 h-3 text-green-500 mr-2" />
                                Contains at least one number
                              </li>
                            </ul>
                          </div>
                        </div>

                        <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
                          <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isLoading ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                Updating...
                              </>
                            ) : (
                              <>
                                <FiLock className="w-4 h-4 mr-2" />
                                Update Password
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;