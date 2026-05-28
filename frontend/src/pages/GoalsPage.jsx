import React, { useState, useEffect } from 'react';
import {
  FiTarget,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCalendar,
  FiBriefcase,
  FiTrendingUp,
  FiCheckCircle,
  FiClock,
  FiBarChart2,
  FiX,
  FiStar,
  FiZap,
  FiFlag,
  FiAward,
  FiArrowUpRight,
  FiLayers,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth.jsx';
import { userService } from '../services/userService.js';
import { useAI } from '../hooks/useAI.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const GoalsPage = () => {
  const { user } = useAuth();
  const { getCareerSuggestions } = useAI();
  const [goals, setGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    archived: 0,
    highPriority: 0,
  });

  const [newGoal, setNewGoal] = useState({
    target_role: '',
    target_industry: '',
    target_companies: '',
    timeframe_months: 12,
    priority: 'medium',
    description: '',
  });

  useEffect(() => {
    loadGoals();
  }, []);

  // Calculate stats when goals change
  useEffect(() => {
    if (goals.length > 0) {
      setStats({
        total: goals.length,
        active: goals.filter(g => g.is_active && !g.is_completed).length,
        completed: goals.filter(g => g.is_completed).length,
        archived: goals.filter(g => !g.is_active).length,
        highPriority: goals.filter(g => (g.priority || g.priority_level) === 'high').length,
      });
    } else {
      setStats({
        total: 0,
        active: 0,
        completed: 0,
        archived: 0,
        highPriority: 0,
      });
    }
  }, [goals]);

  const loadGoals = async () => {
    try {
      setIsLoading(true);
      const data = await userService.getCareerGoals();
      
      // Handle paginated response from Django REST Framework
      let goalsData = [];
      if (Array.isArray(data)) {
        goalsData = data;
      } else if (data?.results && Array.isArray(data.results)) {
        goalsData = data.results;
      } else if (data?.data && Array.isArray(data.data)) {
        goalsData = data.data;
      }
      
      console.log('Goals loaded from DB:', goalsData);
      setGoals(goalsData);
    } catch (error) {
      console.error('Error loading goals:', error);
      setGoals([]);
      toast.error('Failed to load career goals');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddGoal = async () => {
    try {
      const goalData = {
        ...newGoal,
        target_companies: newGoal.target_companies ? newGoal.target_companies.split(',').map(c => c.trim()) : [],
      };
      
      console.log('Adding goal:', goalData);
      const response = await userService.addCareerGoal(goalData);
      console.log('Add goal response:', response);
      
      // Reload goals to ensure we have the latest from DB
      await loadGoals();
      
      setShowAddModal(false);
      setNewGoal({
        target_role: '',
        target_industry: '',
        target_companies: '',
        timeframe_months: 12,
        priority: 'medium',
        description: '',
      });
      toast.success('Career goal added successfully');
    } catch (error) {
      console.error('Error adding goal:', error);
      toast.error('Failed to add career goal');
    }
  };

  const handleUpdateGoal = async () => {
    try {
      // Format data to match backend expectations
      const updateData = {
        title: editingGoal.target_role || editingGoal.title,
        description: editingGoal.description || '',
        target_role: editingGoal.target_role,
        target_industry: editingGoal.target_industry || '',
        target_companies: editingGoal.target_companies || [],
        timeframe_months: editingGoal.timeframe_months || 12,
        priority_level: editingGoal.priority || editingGoal.priority_level || 'medium',
      };
      
      console.log('Updating goal:', updateData);
      const response = await userService.updateCareerGoal(editingGoal.id, updateData);
      console.log('Update response:', response);
      
      // Reload goals to get fresh data
      await loadGoals();
      
      setEditingGoal(null);
      toast.success('Goal updated successfully');
    } catch (error) {
      console.error('Error updating goal:', error);
      toast.error('Failed to update goal');
    }
  };

  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm('Are you sure you want to delete this goal?')) return;
    
    try {
      await userService.deleteCareerGoal(goalId);
      // Reload goals to refresh list
      await loadGoals();
      toast.success('Goal deleted successfully');
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast.error('Failed to delete goal');
    }
  };

  const handleCompleteGoal = async (goalId) => {
    try {
      console.log('Completing goal ID:', goalId);
      const response = await userService.completeCareerGoal(goalId);
      console.log('Complete response:', response);
      
      // Reload goals to get updated data
      await loadGoals();
      
      toast.success('Goal completed successfully! 🎉');
    } catch (error) {
      console.error('Error completing goal:', error);
      toast.error('Failed to complete goal. Please try again.');
    }
  };

  const handleArchiveGoal = async (goalId) => {
    try {
      console.log('Archiving goal ID:', goalId);
      const response = await userService.archiveCareerGoal(goalId);
      console.log('Archive response:', response);
      
      // Reload goals to get updated data
      await loadGoals();
      
      toast.success('Goal archived successfully');
    } catch (error) {
      console.error('Error archiving goal:', error);
      toast.error('Failed to archive goal');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return <FiZap className="w-3 h-3" />;
      case 'medium': return <FiFlag className="w-3 h-3" />;
      case 'low': return <FiClock className="w-3 h-3" />;
      default: return <FiTarget className="w-3 h-3" />;
    }
  };

  const filteredGoals = goals.filter(goal => {
    if (filter === 'all') return true;
    if (filter === 'active') return goal.is_active && !goal.is_completed;
    if (filter === 'completed') return goal.is_completed;
    if (filter === 'archived') return !goal.is_active;
    if (filter === 'high') return (goal.priority || goal.priority_level) === 'high';
    return true;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-pulse">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                ))}
              </div>
            </div>
          </div>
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
            
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                  <FiTarget className="w-4 h-4 mr-2" />
                  Career Goals & Aspirations
                </div>
                
                <h1 className="text-3xl md:text-4xl font-bold">
                  Define Your Future
                </h1>
                
                <p className="text-white/80 max-w-2xl">
                  Set clear career goals and track your progress towards achieving them
                </p>

                <div className="flex items-center space-x-4 pt-4">
                  <div className="flex items-center space-x-2">
                    <FiTarget className="w-4 h-4 text-white/70" />
                    <span className="text-sm">{stats.total} Total Goals</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiTrendingUp className="w-4 h-4 text-white/70" />
                    <span className="text-sm">{stats.active} Active</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiCheckCircle className="w-4 h-4 text-white/70" />
                    <span className="text-sm">{stats.completed} Completed</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="group inline-flex items-center px-6 py-3 bg-white text-gray-900 rounded-xl font-semibold hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-200"
              >
                <FiPlus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform" />
                Add New Goal
                <FiArrowUpRight className="w-4 h-4 ml-2 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Goals</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                    {stats.total}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
                  <FiTarget className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
                  <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                    {stats.active}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                  <FiTrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Completed</p>
                  <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                    {stats.completed}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                  <FiCheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Archived</p>
                  <h3 className="text-2xl font-bold text-gray-600 dark:text-gray-400 mt-1">
                    {stats.archived}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                  <FiClock className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">High Priority</p>
                  <h3 className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
                    {stats.highPriority}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                  <FiZap className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4">
            <div className="flex items-center space-x-2 overflow-x-auto pb-2">
              {[
                { id: 'all', label: 'All Goals', icon: FiLayers },
                { id: 'active', label: 'Active', icon: FiTrendingUp },
                { id: 'completed', label: 'Completed', icon: FiCheckCircle },
                { id: 'archived', label: 'Archived', icon: FiClock },
                { id: 'high', label: 'High Priority', icon: FiZap },
              ].map((f) => {
                const Icon = f.icon;
                const isActive = filter === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFilter(f.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{f.label}</span>
                    {isActive && (
                      <span className="ml-2 bg-white/20 text-white text-xs px-1.5 py-0.5 rounded-full">
                        {filteredGoals.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Goals Grid */}
          {filteredGoals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGoals.map((goal) => (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden group"
                >
                  {/* Card Header with Gradient */}
                  <div className={`h-2 ${
                    goal.is_completed ? 'bg-green-500' :
                    (goal.priority || goal.priority_level) === 'high' ? 'bg-red-500' :
                    (goal.priority || goal.priority_level) === 'medium' ? 'bg-yellow-500' :
                    'bg-indigo-500'
                  }`}></div>

                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${
                            goal.is_completed ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            goal.is_active ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' :
                            'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                          }`}>
                            {goal.is_completed ? 'Completed' : goal.is_active ? 'Active' : 'Archived'}
                          </span>
                        </div>
                        
                        <h3 className="font-semibold text-xl text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {goal.target_role || goal.title}
                        </h3>
                        
                        {goal.target_industry && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {goal.target_industry}
                          </p>
                        )}
                      </div>

                      <div className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-medium ${getPriorityColor(goal.priority || goal.priority_level)}`}>
                        {getPriorityIcon(goal.priority || goal.priority_level)}
                        <span className="capitalize">{goal.priority || goal.priority_level || 'medium'}</span>
                      </div>
                    </div>

                    {goal.description && (
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                        {goal.description}
                      </p>
                    )}

                    <div className="space-y-3 mb-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                      {goal.target_companies?.length > 0 && (
                        <div className="flex items-center text-sm">
                          <FiBriefcase className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                          <span className="text-gray-600 dark:text-gray-400 truncate">
                            {Array.isArray(goal.target_companies) 
                              ? goal.target_companies.slice(0, 3).join(', ')
                              : goal.target_companies}
                            {Array.isArray(goal.target_companies) && goal.target_companies.length > 3 && '...'}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center text-sm">
                        <FiCalendar className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                        <span className="text-gray-600 dark:text-gray-400">
                          {goal.timeframe_months || 12} months timeframe
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center space-x-2">
                        {goal.is_active && !goal.is_completed && (
                          <>
                            <button
                              onClick={() => handleCompleteGoal(goal.id)}
                              className="px-3 py-1.5 text-xs font-medium text-green-600 dark:text-green-400 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors flex items-center space-x-1"
                              title="Mark as complete"
                            >
                              <FiCheckCircle className="w-3 h-3" />
                              <span>Complete</span>
                            </button>
                            <button
                              onClick={() => handleArchiveGoal(goal.id)}
                              className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-lg transition-colors"
                            >
                              Archive
                            </button>
                          </>
                        )}
                        {goal.is_completed && (
                          <span className="px-3 py-1.5 text-xs font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center space-x-1">
                            <FiCheckCircle className="w-3 h-3" />
                            <span>Achieved!</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-1">
                        {!goal.is_completed && (
                          <button
                            onClick={() => setEditingGoal(goal)}
                            className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            title="Edit"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          title="Delete"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-2xl flex items-center justify-center mb-6">
                <FiTarget className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                No career goals yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                {filter !== 'all' 
                  ? `No ${filter} goals found. Try changing your filter.`
                  : 'Set your first career goal to start your journey'}
              </p>
              {filter === 'all' && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-lg"
                >
                  <FiPlus className="w-5 h-5 mr-2" />
                  Add Your First Goal
                </button>
              )}
            </div>
          )}

          {/* Add Goal Modal */}
          <AnimatePresence>
            {showAddModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
                onClick={() => setShowAddModal(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl flex items-center justify-center">
                          <FiTarget className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Add New Career Goal
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Define what you want to achieve in your career
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowAddModal(false)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <FiX className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Target Role *
                        </label>
                        <input
                          type="text"
                          value={newGoal.target_role}
                          onChange={(e) => setNewGoal({ ...newGoal, target_role: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          placeholder="e.g., Senior Software Engineer"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Target Industry
                        </label>
                        <input
                          type="text"
                          value={newGoal.target_industry}
                          onChange={(e) => setNewGoal({ ...newGoal, target_industry: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          placeholder="e.g., Technology, Healthcare"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Target Companies (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={newGoal.target_companies}
                          onChange={(e) => setNewGoal({ ...newGoal, target_companies: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          placeholder="Google, Microsoft, Amazon"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Timeframe (months)
                          </label>
                          <input
                            type="number"
                            value={newGoal.timeframe_months}
                            onChange={(e) => setNewGoal({ ...newGoal, timeframe_months: parseInt(e.target.value) || 12 })}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            min="1"
                            max="60"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Priority
                          </label>
                          <select
                            value={newGoal.priority}
                            onChange={(e) => setNewGoal({ ...newGoal, priority: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Description
                        </label>
                        <textarea
                          value={newGoal.description}
                          onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                          rows="4"
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          placeholder="Describe your career aspirations and what success looks like..."
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-3 mt-6">
                      <button
                        onClick={() => setShowAddModal(false)}
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleAddGoal}
                        disabled={!newGoal.target_role}
                        className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Add Goal
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Edit Goal Modal */}
          <AnimatePresence>
            {editingGoal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
                onClick={() => setEditingGoal(null)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl flex items-center justify-center">
                          <FiEdit2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Edit Career Goal
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Update your career goal details
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setEditingGoal(null)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <FiX className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Target Role *
                        </label>
                        <input
                          type="text"
                          value={editingGoal.target_role || ''}
                          onChange={(e) => setEditingGoal({ ...editingGoal, target_role: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Target Industry
                        </label>
                        <input
                          type="text"
                          value={editingGoal.target_industry || ''}
                          onChange={(e) => setEditingGoal({ ...editingGoal, target_industry: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Timeframe (months)
                          </label>
                          <input
                            type="number"
                            value={editingGoal.timeframe_months || 12}
                            onChange={(e) => setEditingGoal({ ...editingGoal, timeframe_months: parseInt(e.target.value) || 12 })}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            min="1"
                            max="60"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Priority
                          </label>
                          <select
                            value={editingGoal.priority || editingGoal.priority_level || 'medium'}
                            onChange={(e) => setEditingGoal({ ...editingGoal, priority: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Description
                        </label>
                        <textarea
                          value={editingGoal.description || ''}
                          onChange={(e) => setEditingGoal({ ...editingGoal, description: e.target.value })}
                          rows="4"
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-3 mt-6">
                      <button
                        onClick={() => setEditingGoal(null)}
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleUpdateGoal}
                        disabled={!editingGoal.target_role}
                        className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Update Goal
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default GoalsPage;