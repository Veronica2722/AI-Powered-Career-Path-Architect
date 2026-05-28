import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FiCheckCircle,
  FiCircle,
  FiClock,
  FiTrendingUp,
  FiBarChart2,
  FiCalendar,
  FiTarget,
  FiAward,
} from 'react-icons/fi';

const ProgressTracker = ({ roadmap, steps = [], onStepComplete }) => {
  const [viewMode, setViewMode] = useState('steps'); // 'steps', 'timeline', 'stats'

  // Calculate progress based on actual step data
  const completedSteps = steps.filter(s => s.is_completed).length;
  const totalSteps = steps.length;
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  // Calculate time statistics
  const estimatedTime = steps.reduce((acc, step) => 
    acc + (step.estimated_duration_hours || 0), 0
  );
  const spentTime = steps.reduce((acc, step) => 
    acc + (step.actual_duration_hours || 0), 0
  );

  // Get step type counts
  const getStepTypeCount = (type) => {
    return steps.filter(s => s.step_type === type).length;
  };

  const stepTypes = [
    { type: 'learning', label: 'Learning', color: 'blue', count: getStepTypeCount('learning') },
    { type: 'project', label: 'Projects', color: 'green', count: getStepTypeCount('project') },
    { type: 'certification', label: 'Certifications', color: 'purple', count: getStepTypeCount('certification') },
    { type: 'networking', label: 'Networking', color: 'orange', count: getStepTypeCount('networking') },
    { type: 'job_application', label: 'Job Applications', color: 'red', count: getStepTypeCount('job_application') },
    { type: 'interview_prep', label: 'Interview Prep', color: 'pink', count: getStepTypeCount('interview_prep') },
  ].filter(t => t.count > 0); // Only show types that exist

  // Calculate monthly progress
  // Calculate monthly progress - matching TimelineView logic
const monthlyProgress = useMemo(() => {
  if (!roadmap?.total_duration_months || steps.length === 0) return [];
  
  const months = roadmap.total_duration_months;
  const weeksPerMonth = 4;
  const totalWeeks = months * weeksPerMonth;
  const stepsPerWeek = Math.ceil(steps.length / totalWeeks);
  
  // Group steps by month based on week distribution
  const byMonth = {};
  
  steps.forEach((step, index) => {
    // Calculate which week this step belongs to
    const weekIndex = Math.floor(index / stepsPerWeek);
    const monthIndex = Math.floor(weekIndex / weeksPerMonth);
    
    // Ensure we don't exceed bounds
    const safeMonthIndex = Math.min(monthIndex, months - 1);
    
    // Add to month grouping
    if (!byMonth[safeMonthIndex]) {
      byMonth[safeMonthIndex] = [];
    }
    byMonth[safeMonthIndex].push(step);
  });
  
  // Create array for all months
  const monthlyData = [];
  for (let i = 0; i < months; i++) {
    const monthSteps = byMonth[i] || [];
    const completed = monthSteps.filter(s => s.is_completed).length;
    monthlyData.push({
      month: i + 1,
      total: monthSteps.length,
      completed,
      progress: monthSteps.length > 0 ? (completed / monthSteps.length) * 100 : 0
    });
  }
  
  return monthlyData;
}, [steps, roadmap?.total_duration_months]);

  // If no steps, show empty state
  if (!steps || steps.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
          <FiBarChart2 className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Progress Data
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Add steps to your roadmap to track your progress.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {roadmap?.title || 'Your Progress'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Track your journey towards {roadmap?.target_role || 'your goal'}
            </p>
          </div>

          {/* View Toggle */}
          <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('steps')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'steps'
                  ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Steps
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Timeline
            </button>
            <button
              onClick={() => setViewMode('stats')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'stats'
                  ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Stats
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600 dark:text-gray-400">Overall Progress</span>
            <span className="font-medium text-indigo-600 dark:text-indigo-400">
              {progress.toFixed(1)}%
            </span>
          </div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
            />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {completedSteps}/{totalSteps}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Steps Completed</p>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {spentTime}/{estimatedTime}h
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Time Spent</p>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {Math.round(progress)}%
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Completion</p>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalSteps}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Total Activities</p>
          </div>
        </div>
      </div>

      {/* Steps View */}
      {viewMode === 'steps' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Step-by-Step Progress
          </h3>
          <div className="space-y-3">
            {steps.length > 0 ? (
              steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <button
                    onClick={() => onStepComplete?.(step.id, !step.is_completed)}
                    className="flex-shrink-0 focus:outline-none"
                  >
                    {step.is_completed ? (
                      <FiCheckCircle className="w-6 h-6 text-green-500" />
                    ) : (
                      <FiCircle className="w-6 h-6 text-gray-300 dark:text-gray-600 hover:text-indigo-500 transition-colors" />
                    )}
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className={`font-medium ${
                        step.is_completed
                          ? 'text-gray-500 dark:text-gray-400 line-through'
                          : 'text-gray-900 dark:text-white'
                      }`}>
                        Step {step.step_number}: {step.title}
                      </span>
                      {step.is_completed && step.completion_date && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Completed {new Date(step.completion_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    {step.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {step.description}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No steps added yet
              </div>
            )}
          </div>
        </div>
      )}

      {/* Timeline View */}
      {viewMode === 'timeline' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Monthly Progress Timeline
          </h3>
          
          {/* Monthly Progress Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {monthlyProgress.slice(0, 3).map((month) => (
              <div key={month.month} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Month {month.month}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {month.completed}/{month.total} steps
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${month.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Timeline Events */}
          <div className="relative mt-8">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />
            
            <div className="space-y-6">
              {steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative pl-10"
                >
                  <div className={`absolute left-2 w-4 h-4 rounded-full transform -translate-x-1/2 ${
                    step.is_completed
                      ? 'bg-green-500 ring-4 ring-green-100 dark:ring-green-900/30'
                      : 'bg-gray-300 dark:bg-gray-600 ring-4 ring-gray-100 dark:ring-gray-800'
                  }`} />
                  
                  <div className={`bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border ${
                    step.is_completed
                      ? 'border-green-200 dark:border-green-800'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                        Step {step.step_number}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {step.estimated_duration_hours || 0}h
                      </span>
                    </div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {step.title}
                    </h4>
                    {step.is_completed && step.completion_date && (
                      <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center">
                        <FiCheckCircle className="w-3 h-3 mr-1" />
                        Completed on {new Date(step.completion_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stats View */}
      {viewMode === 'stats' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Activity Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Activity Distribution
            </h3>
            <div className="space-y-4">
              {stepTypes.length > 0 ? (
                stepTypes.map((type) => (
                  <div key={type.type}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-400">{type.label}</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {type.count}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-${type.color}-500 rounded-full`}
                        style={{ width: `${(type.count / totalSteps) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  No activities to display
                </p>
              )}
            </div>
          </div>

          {/* Time Analysis */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Time Analysis
            </h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Estimated vs Actual</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {spentTime}/{estimatedTime}h
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: estimatedTime > 0 ? `${(spentTime / estimatedTime) * 100}%` : '0%' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <FiCheckCircle className="w-6 h-6 text-green-600 dark:text-green-400 mx-auto mb-2" />
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {completedSteps}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Completed</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <FiClock className="w-6 h-6 text-yellow-600 dark:text-yellow-400 mx-auto mb-2" />
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {totalSteps - completedSteps}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Remaining</p>
                </div>
              </div>

              {/* Completion Rate */}
              <div className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Completion Rate
                  </span>
                  <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                    {Math.round(progress)}%
                  </span>
                </div>
                <div className="h-2 bg-white dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressTracker;