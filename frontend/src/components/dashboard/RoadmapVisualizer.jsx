import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiTrendingUp,
  FiClock,
  FiTarget,
  FiChevronRight,
  FiCalendar,
  FiCheckCircle,
  FiCircle,
  FiBarChart2,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';

const RoadmapVisualizer = ({ roadmaps = [], limit, showAll = false }) => {
  const [hoveredId, setHoveredId] = useState(null);

  const displayRoadmaps = limit ? roadmaps.slice(0, limit) : roadmaps;

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      case 'in-progress':
        return 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/30';
      case 'paused':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 75) return 'bg-green-500';
    if (progress >= 50) return 'bg-indigo-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-gray-500';
  };

  if (!roadmaps || roadmaps.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <div className="w-16 h-16 mx-auto bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-4">
          <FiTrendingUp className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Roadmaps Yet
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Create your first roadmap to start your career journey
        </p>
        <Link
          to="/roadmap?generate=true"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <HiOutlineSparkles className="w-4 h-4 mr-2" />
          Generate Your First Roadmap
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {displayRoadmaps.map((roadmap) => (
        <motion.div
          key={roadmap.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.02 }}
          onHoverStart={() => setHoveredId(roadmap.id)}
          onHoverEnd={() => setHoveredId(null)}
          className="group"
        >
          <Link
            to={`/roadmap/${roadmap.id}`}
            className="block bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-lg transition-all"
          >
            <div className="flex items-start space-x-4">
              {/* Status Indicator */}
              <div className={`w-2 h-12 rounded-full ${
                roadmap.status === 'completed' ? 'bg-green-500' :
                roadmap.status === 'in-progress' ? 'bg-indigo-500' :
                roadmap.status === 'paused' ? 'bg-yellow-500' :
                'bg-gray-300 dark:bg-gray-600'
              }`} />

              <div className="flex-1">
                {/* Header */}
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {roadmap.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Target: {roadmap.target_role}
                    </p>
                  </div>
                  
                  {roadmap.generated_by_ai && (
                    <div className="p-1 bg-indigo-100 dark:bg-indigo-900/30 rounded">
                      <HiOutlineSparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Progress</span>
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      {roadmap.completion_percentage?.toFixed(0) || 0}%
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${getProgressColor(roadmap.completion_percentage || 0)}`}
                      style={{ width: `${roadmap.completion_percentage || 0}%` }}
                    />
                  </div>
                </div>

                {/* Metrics */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                      <FiClock className="w-4 h-4 mr-1" />
                      <span>{roadmap.total_duration_months} months</span>
                    </div>
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                      <FiBarChart2 className="w-4 h-4 mr-1" />
                      <span>{roadmap.steps?.length || 0} steps</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getStatusColor(roadmap.status)}`}>
                      {roadmap.status || 'Draft'}
                    </span>
                    <FiChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors" />
                  </div>
                </div>

                {/* Next Step Preview (on hover) */}
                {hoveredId === roadmap.id && roadmap.next_step && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg"
                  >
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 mb-1">Next Step:</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {roadmap.next_step.title}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </Link>
        </motion.div>
      ))}

      {!showAll && roadmaps.length > limit && (
        <Link
          to="/roadmap"
          className="block text-center text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium py-2"
        >
          View all {roadmaps.length} roadmaps →
        </Link>
      )}
    </div>
  );
};

export default RoadmapVisualizer;

