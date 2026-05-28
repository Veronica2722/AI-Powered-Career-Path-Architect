import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCheckCircle,
  FiCircle,
  FiClock,
  FiBookOpen,
  FiExternalLink,
  FiEdit2,
  FiTrash2,
  FiChevronDown,
  FiChevronUp,
  FiStar,
  FiUsers,
  FiBriefcase,
  FiAward,
  FiTarget,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import toast from 'react-hot-toast';

const RoadmapStep = ({ step, index, onUpdate, onDelete, onToggleComplete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedStep, setEditedStep] = useState(step);

  const stepTypeIcons = {
    learning: FiBookOpen,
    project: FiBriefcase,
    certification: FiAward,
    networking: FiUsers,
    job: FiTarget,
  };

  const stepTypeColors = {
    learning: {
      bg: 'bg-blue-100 dark:bg-blue-900/30',
      text: 'text-blue-600 dark:text-blue-400',
      border: 'border-blue-200 dark:border-blue-800',
    },
    project: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      text: 'text-green-600 dark:text-green-400',
      border: 'border-green-200 dark:border-green-800',
    },
    certification: {
      bg: 'bg-purple-100 dark:bg-purple-900/30',
      text: 'text-purple-600 dark:text-purple-400',
      border: 'border-purple-200 dark:border-purple-800',
    },
    networking: {
      bg: 'bg-orange-100 dark:bg-orange-900/30',
      text: 'text-orange-600 dark:text-orange-400',
      border: 'border-orange-200 dark:border-orange-800',
    },
    job: {
      bg: 'bg-red-100 dark:bg-red-900/30',
      text: 'text-red-600 dark:text-red-400',
      border: 'border-red-200 dark:border-red-800',
    },
  };

  const StepIcon = stepTypeIcons[step.type] || FiBookOpen;
  const colors = stepTypeColors[step.type] || stepTypeColors.learning;

  const handleSaveEdit = () => {
    onUpdate(step.id, editedStep);
    setIsEditing(false);
    toast.success('Step updated');
  };

  const handleToggleResource = (resourceId) => {
    const updatedResources = step.resources?.map(resource =>
      resource.id === resourceId
        ? { ...resource, completed: !resource.completed }
        : resource
    );
    onUpdate(step.id, { ...step, resources: updatedResources });
  };

  const getDifficultyBadge = (difficulty) => {
    const colors = {
      beginner: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      intermediate: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      advanced: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    };
    return colors[difficulty] || colors.beginner;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group bg-white dark:bg-gray-800 rounded-xl border ${
        step.isCompleted
          ? 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10'
          : 'border-gray-200 dark:border-gray-700 hover:shadow-lg'
      } transition-all`}
    >
      {/* Step Header */}
      <div className="p-4">
        <div className="flex items-start space-x-4">
          {/* Completion Toggle */}
          <button
            onClick={() => onToggleComplete(step.id)}
            className="flex-shrink-0 mt-1"
          >
            {step.isCompleted ? (
              <FiCheckCircle className="w-6 h-6 text-green-500" />
            ) : (
              <FiCircle className="w-6 h-6 text-gray-300 dark:text-gray-600 hover:text-indigo-500 transition-colors" />
            )}
          </button>

          {/* Step Number Badge */}
          <div className={`flex-shrink-0 w-8 h-8 rounded-lg ${colors.bg} ${colors.text} flex items-center justify-center font-semibold`}>
            {index + 1}
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
                <StepIcon className="w-3 h-3 mr-1" />
                {step.type?.charAt(0).toUpperCase() + step.type?.slice(1)}
              </span>
              
              {step.difficulty && (
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getDifficultyBadge(step.difficulty)}`}>
                  <FiStar className="w-3 h-3 mr-1" />
                  {step.difficulty}
                </span>
              )}

              <span className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <FiClock className="w-3 h-3 mr-1" />
                {step.estimatedHours || step.estimated_duration_hours || 0}h
              </span>
            </div>

            {isEditing ? (
              <input
                type="text"
                value={editedStep.title}
                onChange={(e) => setEditedStep({ ...editedStep, title: e.target.value })}
                className="w-full px-2 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                autoFocus
              />
            ) : (
              <h3 className={`font-semibold text-lg ${
                step.isCompleted
                  ? 'text-gray-500 dark:text-gray-400 line-through'
                  : 'text-gray-900 dark:text-white'
              }`}>
                {step.title}
              </h3>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {isExpanded ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <FiEdit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(step.id)}
              className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
            >
              <FiTrash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Expanded Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pl-14 space-y-4"
            >
              {/* Description */}
              {isEditing ? (
                <textarea
                  value={editedStep.description}
                  onChange={(e) => setEditedStep({ ...editedStep, description: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Step description..."
                />
              ) : (
                step.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {step.description}
                  </p>
                )
              )}

              {/* Skills to Develop */}
              {step.skills?.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Skills to Develop
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {step.skills.map((skill, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs rounded-lg"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Resources */}
              {step.resources?.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Learning Resources
                  </h4>
                  <div className="space-y-2">
                    {step.resources.map((resource) => (
                      <div
                        key={resource.id}
                        className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => handleToggleResource(resource.id)}
                            className="flex-shrink-0"
                          >
                            {resource.completed ? (
                              <FiCheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <FiCircle className="w-4 h-4 text-gray-300 dark:text-gray-600" />
                            )}
                          </button>
                          <div>
                            <p className={`text-sm font-medium ${
                              resource.completed
                                ? 'text-gray-500 dark:text-gray-400 line-through'
                                : 'text-gray-900 dark:text-white'
                            }`}>
                              {resource.title}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {resource.type} • {resource.duration || 'Self-paced'}
                            </p>
                          </div>
                        </div>
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          <FiExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {step.notes && (
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <p className="text-xs text-yellow-800 dark:text-yellow-200">
                    📝 {step.notes}
                  </p>
                </div>
              )}

              {/* Edit Controls */}
              {isEditing && (
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedStep(step);
                    }}
                    className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default RoadmapStep;

