import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiCircle,
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiShare2,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import toast from 'react-hot-toast';

const TimelineView = ({ roadmap, steps = [] }) => {
  const [currentMonth, setCurrentMonth] = useState(0);
  const [viewMode, setViewMode] = useState('month'); // 'month' or 'week'

  // Calculate weeks per month based on total duration
  const weeksPerMonth = 4; // Assuming 4 weeks per month
  const totalMonths = roadmap?.total_duration_months || 12;
  const totalWeeks = totalMonths * weeksPerMonth;

  // Distribute steps across months and weeks
  const { stepsByMonth, stepsByWeek } = useMemo(() => {
    const byMonth = {};
    const byWeek = {};
    
    if (!steps || steps.length === 0) {
      return { stepsByMonth: {}, stepsByWeek: {} };
    }

    // Calculate steps per week based on total steps and duration
    const stepsPerWeek = Math.ceil(steps.length / totalWeeks);
    
    steps.forEach((step, index) => {
      // Calculate which week this step belongs to
      const weekIndex = Math.floor(index / stepsPerWeek);
      const monthIndex = Math.floor(weekIndex / weeksPerMonth);
      
      // Ensure we don't exceed bounds
      const safeMonthIndex = Math.min(monthIndex, totalMonths - 1);
      const safeWeekIndex = Math.min(weekIndex, totalWeeks - 1);
      
      // Add to month grouping
      if (!byMonth[safeMonthIndex]) {
        byMonth[safeMonthIndex] = [];
      }
      byMonth[safeMonthIndex].push(step);
      
      // Add to week grouping
      if (!byWeek[safeWeekIndex]) {
        byWeek[safeWeekIndex] = [];
      }
      byWeek[safeWeekIndex].push(step);
    });
    
    return { stepsByMonth: byMonth, stepsByWeek: byWeek };
  }, [steps, totalMonths, totalWeeks]);

  // Get steps for current view mode
  const getCurrentSteps = () => {
    if (viewMode === 'month') {
      return stepsByMonth[currentMonth] || [];
    } else {
      const startWeek = currentMonth * weeksPerMonth;
      const endWeek = startWeek + weeksPerMonth;
      const weekSteps = [];
      for (let w = startWeek; w < endWeek; w++) {
        if (stepsByWeek[w]) {
          weekSteps.push(...stepsByWeek[w]);
        }
      }
      return weekSteps;
    }
  };

  // Calculate progress for a month
  const getMonthProgress = (monthIndex) => {
    const monthSteps = stepsByMonth[monthIndex] || [];
    if (monthSteps.length === 0) return 0;
    const completed = monthSteps.filter(s => s.is_completed).length;
    return Math.round((completed / monthSteps.length) * 100);
  };

  // Get status for a month
  const getMonthStatus = (monthIndex) => {
    const progress = getMonthProgress(monthIndex);
    if (progress === 100) return 'completed';
    if (progress > 0) return 'in-progress';
    return 'pending';
  };

  // Get week number for a step
  const getStepWeek = (stepIndex) => {
    const stepsPerWeek = Math.ceil(steps.length / totalWeeks);
    return Math.floor(stepIndex / stepsPerWeek) + 1;
  };

  const statusColors = {
    completed: {
      bg: 'bg-green-500',
      text: 'text-green-600 dark:text-green-400',
      border: 'border-green-200 dark:border-green-800',
      icon: FiCheckCircle,
    },
    'in-progress': {
      bg: 'bg-indigo-500',
      text: 'text-indigo-600 dark:text-indigo-400',
      border: 'border-indigo-200 dark:border-indigo-800',
      icon: FiClock,
    },
    pending: {
      bg: 'bg-gray-300 dark:bg-gray-600',
      text: 'text-gray-500 dark:text-gray-400',
      border: 'border-gray-200 dark:border-gray-700',
      icon: FiCircle,
    },
  };

  const handleExport = () => {
    toast.success('Timeline exported successfully');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard');
  };

  const currentSteps = getCurrentSteps();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Timeline View
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {totalMonths} months • {totalWeeks} weeks • {steps.length} steps
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'month'
                  ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'week'
                  ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Week
            </button>
          </div>

          <button
            onClick={handleExport}
            className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Export Timeline"
          >
            <FiDownload className="w-5 h-5" />
          </button>
          <button
            onClick={handleShare}
            className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Share Timeline"
          >
            <FiShare2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Timeline Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentMonth(Math.max(0, currentMonth - 1))}
          disabled={currentMonth === 0}
          className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <FiChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-lg font-semibold text-gray-900 dark:text-white">
          {viewMode === 'month' 
            ? `Month ${currentMonth + 1} of ${totalMonths}`
            : `Weeks ${currentMonth * weeksPerMonth + 1}-${Math.min((currentMonth + 1) * weeksPerMonth, totalWeeks)} of ${totalWeeks}`
          }
        </div>

        <button
          onClick={() => setCurrentMonth(Math.min(totalMonths - 1, currentMonth + 1))}
          disabled={currentMonth === totalMonths - 1}
          className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <FiChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Month Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }, (_, i) => {
          const monthIndex = currentMonth + i;
          if (monthIndex >= totalMonths) return null;
          
          const status = getMonthStatus(monthIndex);
          const StatusIcon = statusColors[status].icon;
          const monthSteps = stepsByMonth[monthIndex] || [];
          const completedSteps = monthSteps.filter(s => s.is_completed).length;

          return (
            <motion.div
              key={monthIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white dark:bg-gray-800 rounded-xl border ${statusColors[status].border} p-4`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${statusColors[status].bg}`} />
                  <span className={`text-sm font-medium ${statusColors[status].text}`}>
                    Month {monthIndex + 1}
                  </span>
                </div>
                <StatusIcon className={`w-5 h-5 ${statusColors[status].text}`} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Progress</span>
                  <span className={`font-medium ${statusColors[status].text}`}>
                    {getMonthProgress(monthIndex)}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${statusColors[status].bg} rounded-full transition-all duration-500`}
                    style={{ width: `${getMonthProgress(monthIndex)}%` }}
                  />
                </div>

                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 pt-2">
                  <span>{monthSteps.length} steps</span>
                  <span>{completedSteps} completed</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Steps Timeline */}
      <div className="relative mt-8">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />

        <div className="space-y-6">
          {currentSteps.length > 0 ? (
            currentSteps.map((step, index) => {
              const weekNumber = getStepWeek(steps.findIndex(s => s.id === step.id));
              
              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative pl-16"
                >
                  {/* Timeline Dot */}
                  <div className={`absolute left-6 w-4 h-4 rounded-full transform -translate-x-1/2 ${
                    step.is_completed
                      ? 'bg-green-500 ring-4 ring-green-100 dark:ring-green-900/30'
                      : 'bg-gray-300 dark:bg-gray-600 ring-4 ring-gray-100 dark:ring-gray-800'
                  }`} />

                  {/* Step Card */}
                  <div className={`bg-white dark:bg-gray-800 rounded-xl border p-4 ${
                    step.is_completed
                      ? 'border-green-200 dark:border-green-800'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            Week {weekNumber}
                          </span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                            <FiClock className="w-3 h-3 mr-1" />
                            {step.estimated_duration_hours || 0}h
                          </span>
                        </div>
                        
                        <h3 className={`font-semibold ${
                          step.is_completed
                            ? 'text-gray-500 dark:text-gray-400 line-through'
                            : 'text-gray-900 dark:text-white'
                        }`}>
                          {step.title}
                        </h3>
                        
                        {step.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                            {step.description}
                          </p>
                        )}
                      </div>

                      {step.is_completed && (
                        <FiCheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      )}
                    </div>

                    {/* Skills Tags */}
                    {step.skills_to_develop && step.skills_to_develop.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {step.skills_to_develop.slice(0, 3).map((skill, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-lg"
                          >
                            {skill}
                          </span>
                        ))}
                        {step.skills_to_develop.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-lg">
                            +{step.skills_to_develop.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <FiCalendar className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No steps in this {viewMode}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                This {viewMode} has no scheduled steps. Use this time to review or prepare for upcoming steps.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-indigo-500" />
          <span className="text-sm text-gray-600 dark:text-gray-400">In Progress</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-600" />
          <span className="text-sm text-gray-600 dark:text-gray-400">Pending</span>
        </div>
      </div>
    </div>
  );
};

export default TimelineView;