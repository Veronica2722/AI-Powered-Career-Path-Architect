import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiSave,
  FiX,
  FiChevronUp,
  FiChevronDown,
  FiShare2,
  FiDownload,
  FiExternalLink,
  FiClock,
  FiCheckCircle,
  FiCircle,
  FiFileText,
  FiEye,
  FiArrowLeft,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import { motion, AnimatePresence } from 'framer-motion';
import { roadmapService } from '../../services/roadmapService';
import { aiService } from '../../services/aiService';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

// LoadingOverlay Component
const LoadingOverlay = ({ show, message }) => {
  if (!show) return null;
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-2xl flex flex-col items-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-700 dark:text-gray-300 font-medium">{message || 'Loading...'}</p>
      </div>
    </div>
  );
};

// Custom components for markdown rendering
const MarkdownComponents = {
  h1: ({ node, ...props }) => (
    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-8 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700" {...props} />
  ),
  h2: ({ node, ...props }) => (
    <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mt-6 mb-3" {...props} />
  ),
  h3: ({ node, ...props }) => (
    <h3 className="text-xl font-medium text-gray-800 dark:text-gray-200 mt-5 mb-2" {...props} />
  ),
  p: ({ node, ...props }) => (
    <p className="text-gray-600 dark:text-gray-400 mb-3 leading-relaxed" {...props} />
  ),
  ul: ({ node, ...props }) => (
    <ul className="list-disc pl-6 mb-4 space-y-1 text-gray-600 dark:text-gray-400" {...props} />
  ),
  ol: ({ node, ...props }) => (
    <ol className="list-decimal pl-6 mb-4 space-y-1 text-gray-600 dark:text-gray-400" {...props} />
  ),
  li: ({ node, ...props }) => (
    <li className="mb-1" {...props} />
  ),
  strong: ({ node, ...props }) => (
    <strong className="font-semibold text-gray-900 dark:text-white" {...props} />
  ),
  a: ({ node, href, ...props }) => (
    <a 
      href={href} 
      className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium" 
      target="_blank" 
      rel="noopener noreferrer" 
      {...props} 
    />
  ),
  code: ({ node, inline, className, children, ...props }) => {
    if (inline) {
      return (
        <code className="bg-gray-100 dark:bg-gray-800 rounded px-1.5 py-0.5 text-sm font-mono text-indigo-600 dark:text-indigo-400" {...props}>
          {children}
        </code>
      );
    }
    return (
      <pre className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 mb-4 overflow-x-auto">
        <code className={`text-sm font-mono text-gray-800 dark:text-gray-300 ${className || ''}`} {...props}>
          {children}
        </code>
      </pre>
    );
  },
};

const StepEditor = ({ step, onSave, onCancel }) => {
  const [formData, setFormData] = useState(step || {
    title: '',
    description: '',
    step_type: 'learning',
    estimated_duration_hours: 40,
    skills_to_develop: [],
    resources: [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      skills_to_develop: formData.skills_to_develop || [],
    };
    onSave(submitData);
  };

  const addSkill = () => {
    const skill = prompt('Enter skill name:');
    if (skill) {
      setFormData(prev => ({
        ...prev,
        skills_to_develop: [...(prev.skills_to_develop || []), skill],
      }));
    }
  };

  const removeSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      skills_to_develop: (prev.skills_to_develop || []).filter((_, i) => i !== index),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Step Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Description *
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          rows="3"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Step Type
          </label>
          <select
            value={formData.step_type}
            onChange={(e) => setFormData(prev => ({ ...prev, step_type: e.target.value }))}
            className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="learning">Learning</option>
            <option value="project">Project</option>
            <option value="certification">Certification</option>
            <option value="networking">Networking</option>
            <option value="job_application">Job Application</option>
            <option value="interview_prep">Interview Prep</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Estimated Hours
          </label>
          <input
            type="number"
            value={formData.estimated_duration_hours}
            onChange={(e) => setFormData(prev => ({ ...prev, estimated_duration_hours: parseInt(e.target.value) || 0 }))}
            className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            min="1"
            max="500"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Skills to Develop
          </label>
          <button
            type="button"
            onClick={addSkill}
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            + Add Skill
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(formData.skills_to_develop || []).map((skill, index) => (
            <span key={index} className="inline-flex items-center px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-full text-sm">
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(index)}
                className="ml-2 hover:text-red-600"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <FiX className="w-4 h-4 inline mr-2" />
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <FiSave className="w-4 h-4 inline mr-2" />
          Save Step
        </button>
      </div>
    </form>
  );
};

const StepCard = ({ step, index, totalSteps, onEdit, onDelete, onMove, onToggleComplete }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStepTypeColor = (type) => {
    const colors = {
      learning: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      project: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      certification: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      networking: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      job_application: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      interview_prep: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400',
    };
    return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg border ${
        step.is_completed 
          ? 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10' 
          : 'border-gray-200 dark:border-gray-700'
      } p-4 group`}
    >
      <div className="flex items-start">
        {/* Completion Toggle */}
        <button
          onClick={() => onToggleComplete(step.id, !step.is_completed)}
          className="flex-shrink-0 mr-3 mt-2"
        >
          {step.is_completed ? (
            <FiCheckCircle className="w-5 h-5 text-green-500" />
          ) : (
            <FiCircle className="w-5 h-5 text-gray-300 dark:text-gray-600 hover:text-indigo-500 transition-colors" />
          )}
        </button>

        {/* Step number */}
        <div className="flex-shrink-0 mr-4">
          <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
            <span className="font-bold text-indigo-700 dark:text-indigo-400">{step.step_number}</span>
          </div>
          {index < totalSteps - 1 && (
            <div className="h-full w-0.5 bg-gray-300 dark:bg-gray-700 mx-auto mt-2"></div>
          )}
        </div>

        {/* Step content */}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h4 className={`font-semibold text-lg ${
                  step.is_completed 
                    ? 'text-gray-500 dark:text-gray-400 line-through' 
                    : 'text-gray-900 dark:text-white'
                }`}>
                  {step.title}
                </h4>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStepTypeColor(step.step_type)}`}>
                  {step.step_type?.replace('_', ' ')}
                </span>
                {step.is_completed && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                    Completed
                  </span>
                )}
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {step.description}
              </p>
            </div>

            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onMove(step.id, 'up')}
                disabled={index === 0}
                className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30"
                title="Move up"
              >
                <FiChevronUp className="w-4 h-4" />
              </button>
              <button
                onClick={() => onMove(step.id, 'down')}
                disabled={index === totalSteps - 1}
                className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30"
                title="Move down"
              >
                <FiChevronDown className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
              </button>
              <button
                onClick={() => onEdit(step)}
                className="p-1.5 text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                title="Edit"
              >
                <FiEdit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(step.id)}
                className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                title="Delete"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Step details */}
          <div className="mt-3 space-y-2">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
                <FiClock className="w-4 h-4" />
                <span>{step.estimated_duration_hours || 0} hours</span>
              </div>
            </div>

            {/* Skills */}
            {step.skills_to_develop && step.skills_to_develop.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Skills:
                </p>
                <div className="flex flex-wrap gap-1">
                  {step.skills_to_develop.map((skill, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded text-xs">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Expanded content */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    {/* Resources */}
                    {step.resources && step.resources.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Resources:
                        </p>
                        <div className="space-y-2">
                          {step.resources.map((resource, idx) => (
                            <a
                              key={idx}
                              href={resource.url || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                            >
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {resource.title || resource.name}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {resource.type} • {resource.duration || 'Self-paced'}
                                </p>
                              </div>
                              <FiExternalLink className="w-4 h-4 text-gray-400" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    {step.user_notes && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Your Notes:
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                          {step.user_notes}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const RoadmapBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [showRawDescription, setShowRawDescription] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [editingStep, setEditingStep] = useState(null);
  const [showStepEditor, setShowStepEditor] = useState(false);
  const [roadmapSettings, setRoadmapSettings] = useState({
    title: '',
    description: '',
    target_role: '',
    target_industry: '',
    total_duration_months: 12,
  });
  const [dataLoadAttempted, setDataLoadAttempted] = useState(false);

  // ✅ FIXED: Use object format for TanStack Query v5
  const { data: roadmap, isLoading, error, refetch } = useQuery({
    queryKey: ['roadmap', id],
    queryFn: () => {
      if (!id) {
        console.log('No roadmap ID provided');
        return null;
      }
      console.log('Fetching roadmap with ID:', id);
      return roadmapService.getRoadmap(id);
    },
    enabled: !!id, // Only run if ID exists
    retry: 2,
    staleTime: 0,
    gcTime: 0, // ✅ cacheTime is now gcTime in v5
    onSuccess: (data) => {
      console.log('✅ Roadmap data loaded successfully for ID:', id);
      console.log('Title:', data?.title);
      console.log('Steps count:', data?.steps?.length);
      
      if (data) {
        setRoadmapSettings({
          title: data.title || '',
          description: data.description || '',
          target_role: data.target_role || '',
          target_industry: data.target_industry || '',
          total_duration_months: data.total_duration_months || 12,
        });
      }
      setDataLoadAttempted(true);
    },
    onError: (error) => {
      console.error('❌ Error fetching roadmap:', error);
      if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Data:', error.response.data);
      }
      toast.error('Failed to load roadmap');
      setDataLoadAttempted(true);
    }
  });

  // Force refetch when ID changes
  useEffect(() => {
    if (id) {
      console.log('🔄 Roadmap ID changed to:', id);
      refetch();
    }
  }, [id, refetch]);

  // Log whenever roadmap data changes
  useEffect(() => {
    if (roadmap) {
      console.log('📊 Roadmap state updated for ID:', roadmap.id);
    }
  }, [roadmap]);

  // ✅ FIXED: Use object format for mutations
  const updateRoadmapMutation = useMutation({
    mutationFn: (data) => roadmapService.updateRoadmap(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', id] });
      refetch();
      toast.success('Roadmap updated successfully');
      setIsEditing(false);
    },
    onError: (error) => {
      toast.error('Failed to update roadmap');
      console.error('Update error:', error);
    }
  });

  // ✅ FIXED: Use object format for mutations
  const addStepMutation = useMutation({
    mutationFn: (stepData) => {
      console.log('Adding step to roadmap:', id);
      console.log('Step data:', stepData);
      return roadmapService.addStep(id, stepData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', id] });
      refetch();
      setShowStepEditor(false);
      setEditingStep(null);
      toast.success('Step added successfully');
    },
    onError: (error) => {
      console.error('Add step error details:', error.response?.data || error);
      const errorMessage = error.response?.data?.roadmap?.[0] || 
                          error.response?.data?.message || 
                          'Failed to add step.';
      toast.error(errorMessage);
    }
  });

  // ✅ FIXED: Use object format for mutations
  const updateStepMutation = useMutation({
    mutationFn: ({ stepId, data }) => roadmapService.updateStep(stepId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', id] });
      refetch();
      setShowStepEditor(false);
      setEditingStep(null);
      toast.success('Step updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update step');
      console.error('Update step error:', error);
    }
  });

  // ✅ FIXED: Use object format for mutations
  const deleteStepMutation = useMutation({
    mutationFn: (stepId) => roadmapService.deleteStep(stepId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', id] });
      refetch();
      toast.success('Step deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete step');
      console.error('Delete step error:', error);
    }
  });

  // ✅ FIXED: Use object format for mutations
  const toggleStepMutation = useMutation({
    mutationFn: ({ stepId, isCompleted }) => roadmapService.toggleStepCompletion(stepId, isCompleted),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', id] });
      refetch();
    },
    onError: (error) => {
      toast.error('Failed to update step status');
      console.error('Toggle step error:', error);
    }
  });

  // Move step mutation (placeholder)
  const moveStepMutation = useMutation({
    mutationFn: ({ stepId, direction }) => {
      console.log('Move step:', stepId, direction);
      return Promise.resolve();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', id] });
      refetch();
    },
  });

  // Generate with AI
  const generateWithAI = async () => {
    if (!roadmapSettings.target_role) {
      toast.error('Please set a target role first');
      return;
    }

    try {
      const loadingToast = toast.loading('Generating roadmap with AI...');
      
      console.log('Generating roadmap for role:', roadmapSettings.target_role);
      
      const response = await aiService.generateRoadmapSteps({
        target_role: roadmapSettings.target_role,
        target_industry: roadmapSettings.target_industry,
        timeframe_months: roadmapSettings.total_duration_months,
        current_skills: [],
      });
      
      console.log('AI generation response:', response);
      
      toast.dismiss(loadingToast);
      
      if (response && response.id) {
        toast.success(`Roadmap generated successfully!`);
        queryClient.invalidateQueries({ queryKey: ['roadmap', id] });
        refetch();
        return response;
      } else {
        throw new Error('Invalid response from server');
      }
      
    } catch (error) {
      console.error('AI generation error:', error);
      toast.error('Failed to generate roadmap. Please try again.');
    }
  };

  const handleSaveStep = (stepData) => {
    if (!id) {
      toast.error('Roadmap ID is missing');
      return;
    }
    
    if (editingStep) {
      updateStepMutation.mutate({ stepId: editingStep.id, data: stepData });
    } else {
      addStepMutation.mutate({
        ...stepData,
        step_number: (roadmap?.steps?.length || 0) + 1,
      });
    }
  };

  const handleEditStep = (step) => {
    setEditingStep(step);
    setShowStepEditor(true);
  };

  const handleDeleteStep = (stepId) => {
    if (window.confirm('Are you sure you want to delete this step?')) {
      deleteStepMutation.mutate(stepId);
    }
  };

  const handleToggleComplete = (stepId, isCompleted) => {
    toggleStepMutation.mutate({ stepId, isCompleted });
  };

  const handleMoveStep = (stepId, direction) => {
    moveStepMutation.mutate({ stepId, direction });
  };

  const exportRoadmap = () => {
    roadmapService.exportRoadmap(roadmap?.id).then(() => {
      toast.success('Roadmap exported');
    }).catch(() => {
      toast.error('Failed to export roadmap');
    });
  };

  const handleManualRefetch = () => {
    console.log('Manual refetch triggered for ID:', id);
    refetch();
  };

  const handleBackToRoadmaps = () => {
    navigate('/roadmap');
  };

  const isLoadingAny = 
    updateRoadmapMutation.isPending || // ✅ isLoading is now isPending in v5
    addStepMutation.isPending ||
    updateStepMutation.isPending ||
    deleteStepMutation.isPending ||
    toggleStepMutation.isPending ||
    moveStepMutation.isPending;

  // If no ID is provided, show message
  if (!id) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 mx-auto bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mb-4">
          <FiX className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Roadmap Selected
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Please select a roadmap from the list to view its details.
        </p>
        <button
          onClick={handleBackToRoadmaps}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center"
        >
          <FiArrowLeft className="w-4 h-4 mr-2" />
          Back to Roadmaps
        </button>
      </div>
    );
  }

  if (isLoading && !dataLoadAttempted) {
    return <LoadingSpinner fullScreen text="Loading roadmap..." />;
  }

  if (error || (!roadmap && dataLoadAttempted)) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 mx-auto bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
          <FiX className="w-8 h-8 text-red-600 dark:text-red-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Roadmap not found
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          The requested roadmap (ID: {id}) could not be found.
        </p>
        <button
          onClick={handleBackToRoadmaps}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center"
        >
          <FiArrowLeft className="w-4 h-4 mr-2" />
          Back to Roadmaps
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Debug info - remove in production */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded text-xs flex justify-between items-center">
        <div>
          <button onClick={handleManualRefetch} className="text-indigo-600 underline mr-2">
            🔄 Manual Refetch
          </button>
          Roadmap ID: {id} | Title: "{roadmap?.title}" | Steps: {roadmap?.steps?.length || 0}
        </div>
        <button
          onClick={handleBackToRoadmaps}
          className="text-indigo-600 hover:text-indigo-800 flex items-center text-xs"
        >
          <FiArrowLeft className="w-3 h-3 mr-1" />
          Back to list
        </button>
      </div>

      {/* Roadmap header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between">
          <div className="flex-1">
            {isEditing ? (
              <input
                type="text"
                value={roadmapSettings.title}
                onChange={(e) => setRoadmapSettings(prev => ({ ...prev, title: e.target.value }))}
                className="text-2xl font-bold bg-transparent border-b-2 border-gray-300 dark:border-gray-600 focus:border-indigo-500 outline-none w-full pb-1"
                placeholder="Roadmap Title"
              />
            ) : (
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {roadmap?.title || 'Untitled Roadmap'}
                </h1>
                {roadmap?.target_role && (
                  <p className="text-sm text-indigo-600 dark:text-indigo-400 mt-1">
                    Target: {roadmap.target_role}
                  </p>
                )}
              </div>
            )}
            
            {/* Description Section with Show More/Less Button */}
            <div className="mt-4">
              {!isEditing && roadmap?.description && (
                <div className="flex justify-end mb-2 space-x-2">
                  <button
                    onClick={() => setShowRawDescription(!showRawDescription)}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    {showRawDescription ? (
                      <>
                        <FiEye className="w-3 h-3" />
                        Show formatted
                      </>
                    ) : (
                      <>
                        <FiFileText className="w-3 h-3" />
                        Show raw
                      </>
                    )}
                  </button>
                </div>
              )}

              {isEditing ? (
                <textarea
                  value={roadmapSettings.description}
                  onChange={(e) => setRoadmapSettings(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full text-gray-600 dark:text-gray-400 bg-transparent border-2 border-gray-300 dark:border-gray-600 focus:border-indigo-500 outline-none p-4 rounded-lg font-mono text-sm"
                  rows="12"
                  placeholder="Add a detailed roadmap description... (Supports Markdown formatting)"
                />
              ) : (
                <div className="prose prose-indigo max-w-none dark:prose-invert">
                  {roadmap?.description ? (
                    showRawDescription ? (
                      <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto text-sm font-mono whitespace-pre-wrap">
                        {roadmap.description}
                      </pre>
                    ) : (
                      <>
                        <div className={!showFullDescription ? 'line-clamp-6' : ''}>
                          <ReactMarkdown 
                            remarkPlugins={[remarkGfm]}
                            components={MarkdownComponents}
                          >
                            {roadmap.description}
                          </ReactMarkdown>
                        </div>
                        {roadmap.description.split('\n').length > 10 && (
                          <button
                            onClick={() => setShowFullDescription(!showFullDescription)}
                            className="mt-4 text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium"
                          >
                            {showFullDescription ? 'Show less' : 'Show more'}
                          </button>
                        )}
                      </>
                    )
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 italic">No description available</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-3 mt-4 lg:mt-0 lg:ml-4">
            {isEditing ? (
              <>
                <button
                  onClick={() => {
                    updateRoadmapMutation.mutate(roadmapSettings);
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FiSave className="w-4 h-4 inline mr-2" />
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <FiX className="w-4 h-4 inline mr-2" />
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <FiEdit2 className="w-4 h-4 inline mr-2" />
                  Edit
                </button>
                <button
                  onClick={exportRoadmap}
                  className="px-4 py-2 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <FiDownload className="w-4 h-4 inline mr-2" />
                  Export
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success('Link copied to clipboard');
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <FiShare2 className="w-4 h-4 inline mr-2" />
                  Share
                </button>
              </>
            )}
          </div>
        </div>

        {/* Roadmap stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">Progress</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {roadmap?.completion_percentage?.toFixed(1) || 0}%
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">Steps</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {roadmap?.steps?.length || 0}
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">Duration</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {roadmap?.total_duration_months || 12} months
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">Target Role</p>
            <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
              {roadmap?.target_role || 'Not set'}
            </p>
          </div>
        </div>
      </div>

      {/* Step editor modal */}
      <AnimatePresence>
        {showStepEditor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowStepEditor(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {editingStep ? 'Edit Step' : 'Add New Step'}
                  </h3>
                  <button
                    onClick={() => {
                      setShowStepEditor(false);
                      setEditingStep(null);
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>
                <StepEditor
                  step={editingStep}
                  onSave={handleSaveStep}
                  onCancel={() => {
                    setShowStepEditor(false);
                    setEditingStep(null);
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Steps section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Steps ({roadmap?.steps?.length || 0})
          </h3>
          <div className="flex items-center space-x-3">
            <button
              onClick={generateWithAI}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <HiOutlineSparkles className="w-4 h-4 inline mr-2" />
              AI Generate
            </button>
            <button
              onClick={() => {
                setEditingStep(null);
                setShowStepEditor(true);
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <FiPlus className="w-4 h-4 inline mr-2" />
              Add Step
            </button>
          </div>
        </div>

        {/* Steps list */}
        <div className="space-y-4">
          {roadmap?.steps && roadmap.steps.length > 0 ? (
            roadmap.steps.map((step, index) => (
              <StepCard
                key={step.id}
                step={step}
                index={index}
                totalSteps={roadmap.steps.length}
                onEdit={handleEditStep}
                onDelete={handleDeleteStep}
                onMove={handleMoveStep}
                onToggleComplete={handleToggleComplete}
              />
            ))
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <FiX className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No steps yet
              </h4>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Add steps to build your career roadmap
              </p>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={generateWithAI}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <HiOutlineSparkles className="w-4 h-4 mr-2" />
                  Generate with AI
                </button>
                <button
                  onClick={() => setShowStepEditor(true)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <FiPlus className="w-4 h-4 mr-2" />
                  Add First Step
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Loading overlay */}
      <LoadingOverlay
        show={isLoadingAny}
        message="Saving changes..."
      />
    </div>
  );
};

export default RoadmapBuilder;