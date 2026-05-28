import React, { useState, useEffect } from 'react';
import {
  FiBookOpen,
  FiFilter,
  FiSearch,
  FiClock,
  FiStar,
  FiTrendingUp,
  FiCheckCircle,
  FiExternalLink,
  FiHeart,
  FiBookmark,
  FiPlayCircle,
  FiFileText,
  FiVideo,
  FiAward,
  FiX,
  FiZap,
  FiLayers,
  FiArrowUpRight,
  FiUsers,
  FiBarChart2,
  FiTarget,
  FiRefreshCw,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth.jsx';
import { roadmapService } from '../services/roadmapService.js';
import { useAI } from '../hooks/useAI.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const LearningPage = () => {
  const { user } = useAuth();
  const { generateLearningResources } = useAI();
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [recommendations, setRecommendations] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showFullRecommendations, setShowFullRecommendations] = useState(true);
  const [bookmarked, setBookmarked] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    bookmarked: 0,
  });

  const categories = [
    { id: 'all', name: 'All Categories', icon: FiLayers },
    { id: 'development', name: 'Development', icon: FiTrendingUp },
    { id: 'data-science', name: 'Data Science', icon: FiBarChart2 },
    { id: 'design', name: 'Design', icon: FiStar },
    { id: 'business', name: 'Business', icon: FiTrendingUp },
    { id: 'marketing', name: 'Marketing', icon: FiTrendingUp },
  ];

  const resourceTypes = [
    { id: 'all', name: 'All Types', icon: FiLayers },
    { id: 'course', name: 'Courses', icon: FiPlayCircle },
    { id: 'book', name: 'Books', icon: FiBookOpen },
    { id: 'article', name: 'Articles', icon: FiFileText },
    { id: 'video', name: 'Videos', icon: FiVideo },
    { id: 'certification', name: 'Certifications', icon: FiAward },
  ];

  const difficulties = [
    { id: 'all', name: 'All Levels' },
    { id: 'beginner', name: 'Beginner' },
    { id: 'intermediate', name: 'Intermediate' },
    { id: 'advanced', name: 'Advanced' },
  ];

  useEffect(() => {
    loadResources();
    loadUserProgress();
    // Load saved recommendations from localStorage
    const savedRecommendations = localStorage.getItem('learningRecommendations');
    if (savedRecommendations) {
      try {
        setRecommendations(JSON.parse(savedRecommendations));
      } catch (e) {
        console.error('Error loading saved recommendations:', e);
      }
    }
  }, []);

  // Save recommendations to localStorage whenever they change
  useEffect(() => {
    if (recommendations) {
      localStorage.setItem('learningRecommendations', JSON.stringify(recommendations));
    }
  }, [recommendations]);

  // Update stats when resources or progress change
  useEffect(() => {
    setStats({
      total: resources.length,
      completed: completed.length,
      inProgress: bookmarked.length - completed.length,
      bookmarked: bookmarked.length,
    });
  }, [resources, bookmarked, completed]);

  const loadResources = async () => {
    try {
      setIsLoading(true);
      
      const data = await roadmapService.getLearningResources({
        type: selectedType !== 'all' ? selectedType : undefined,
        difficulty: selectedDifficulty !== 'all' ? selectedDifficulty : undefined,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        search: searchQuery || undefined,
      });
      
      // Handle different response formats
      if (Array.isArray(data)) {
        setResources(data);
      } else if (data?.results) {
        setResources(data.results);
      } else if (data?.data) {
        setResources(data.data);
      } else {
        setResources([]);
      }
    } catch (error) {
      console.error('Error loading resources:', error);
      setResources([]);
      toast.error('Failed to load learning resources');
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce search to avoid too many API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isLoading) {
        loadResources();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedType, selectedDifficulty]);

  const loadUserProgress = () => {
    // Load from localStorage or API
    const savedBookmarks = JSON.parse(localStorage.getItem('bookmarked_resources') || '[]');
    const savedCompleted = JSON.parse(localStorage.getItem('completed_resources') || '[]');
    setBookmarked(savedBookmarks);
    setCompleted(savedCompleted);
  };

  const handleGenerateRecommendations = async () => {
    if (!user?.skills?.length) {
      toast.error('Please add your skills first');
      return;
    }

    setIsGenerating(true);
    try {
      const aiRecommendations = await generateLearningResources.mutateAsync({
        skills: user.skills.map(s => s.skill_name),
        goals: user.career_goals || [],
      });
      
      // Add timestamp to recommendations
      const recommendationsWithTimestamp = {
        ...aiRecommendations,
        timestamp: new Date().toISOString(),
        skills: user.skills.map(s => s.skill_name),
      };
      
      setRecommendations(recommendationsWithTimestamp);
      setShowFullRecommendations(true);
      toast.success('Learning recommendations generated!');
    } catch (error) {
      toast.error('Failed to generate recommendations');
    } finally {
      setIsGenerating(false);
    }
  };

  const clearRecommendations = () => {
    setRecommendations(null);
    localStorage.removeItem('learningRecommendations');
    toast.success('Recommendations cleared');
  };

  const handleBookmark = (resourceId) => {
    const newBookmarks = bookmarked.includes(resourceId)
      ? bookmarked.filter(id => id !== resourceId)
      : [...bookmarked, resourceId];
    
    setBookmarked(newBookmarks);
    localStorage.setItem('bookmarked_resources', JSON.stringify(newBookmarks));
    toast.success(bookmarked.includes(resourceId) ? 'Removed from bookmarks' : 'Added to bookmarks');
  };

  const handleComplete = (resourceId) => {
    const newCompleted = completed.includes(resourceId)
      ? completed.filter(id => id !== resourceId)
      : [...completed, resourceId];
    
    setCompleted(newCompleted);
    localStorage.setItem('completed_resources', JSON.stringify(newCompleted));
    toast.success(completed.includes(resourceId) ? 'Marked as incomplete' : 'Completed! 🎉');
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'course': return <FiPlayCircle className="w-4 h-4" />;
      case 'book': return <FiBookOpen className="w-4 h-4" />;
      case 'article': return <FiFileText className="w-4 h-4" />;
      case 'video': return <FiVideo className="w-4 h-4" />;
      case 'certification': return <FiAward className="w-4 h-4" />;
      default: return <FiBookOpen className="w-4 h-4" />;
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700';
    }
  };

  const getDifficultyIcon = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return <FiStar className="w-3 h-3" />;
      case 'intermediate': return <FiTrendingUp className="w-3 h-3" />;
      case 'advanced': return <FiZap className="w-3 h-3" />;
      default: return null;
    }
  };

  // Parse the recommendations text into structured sections
  const parseRecommendations = (text) => {
    if (!text) return null;
    
    const sections = [];
    const lines = text.split('\n');
    let currentSection = null;
    let currentResource = null;
    
    lines.forEach(line => {
      const trimmed = line.trim();
      
      // Check for resource titles (usually starts with ## or **)
      if (trimmed.startsWith('## ') || (trimmed.startsWith('**') && trimmed.endsWith('**'))) {
        if (currentResource) {
          sections.push(currentResource);
        }
        currentResource = {
          title: trimmed.replace(/^##\s*|\*\*/g, ''),
          fields: {},
          description: '',
        };
      }
      // Check for field labels (usually **Field:**)
      else if (trimmed.includes('**') && trimmed.includes(':')) {
        const colonIndex = trimmed.indexOf(':');
        const fieldName = trimmed.substring(0, colonIndex).replace(/\*\*/g, '').trim();
        const fieldValue = trimmed.substring(colonIndex + 1).replace(/\*\*/g, '').trim();
        if (currentResource) {
          currentResource.fields[fieldName.toLowerCase()] = fieldValue;
        }
      }
      // Everything else is description
      else if (trimmed && currentResource) {
        if (currentResource.description) {
          currentResource.description += ' ' + trimmed;
        } else {
          currentResource.description = trimmed;
        }
      }
    });
    
    if (currentResource) {
      sections.push(currentResource);
    }
    
    return sections;
  };

  const parsedRecommendations = recommendations?.text ? parseRecommendations(recommendations.text) : [];

  if (isLoading && resources.length === 0) {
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
                  <FiBookOpen className="w-4 h-4 mr-2" />
                  Learning Resources
                </div>
                
                <h1 className="text-3xl md:text-4xl font-bold">
                  Expand Your Knowledge
                </h1>
                
                <p className="text-white/80 max-w-2xl">
                  Discover courses, books, and articles to advance your skills and career
                </p>

                <div className="flex items-center space-x-4 pt-4">
                  <div className="flex items-center space-x-2">
                    <FiLayers className="w-4 h-4 text-white/70" />
                    <span className="text-sm">{stats.total} Resources</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiCheckCircle className="w-4 h-4 text-white/70" />
                    <span className="text-sm">{stats.completed} Completed</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiClock className="w-4 h-4 text-white/70" />
                    <span className="text-sm">{stats.inProgress} In Progress</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleGenerateRecommendations}
                  disabled={isGenerating}
                  className="group inline-flex items-center px-6 py-3 bg-white text-gray-900 rounded-xl font-semibold hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <HiOutlineSparkles className="w-5 h-5 mr-2 text-indigo-600 group-hover:rotate-12 transition-transform" />
                  <span>{isGenerating ? 'Generating...' : 'AI Recommendations'}</span>
                  <FiArrowUpRight className="w-4 h-4 ml-2 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
                
                {recommendations && (
                  <button
                    onClick={clearRecommendations}
                    className="p-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-colors"
                    title="Clear recommendations"
                  >
                    <FiRefreshCw className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Resources</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                    {stats.total}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
                  <FiBookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Completed</p>
                  <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                    {stats.completed}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                  <FiCheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">In Progress</p>
                  <h3 className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mt-1">
                    {stats.inProgress}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                  <FiClock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Bookmarked</p>
                  <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                    {stats.bookmarked}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                  <FiBookmark className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <div className="flex flex-col space-y-4">
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Search resources by title, description, or tags..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Resource Type
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    {resourceTypes.map(type => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Difficulty
                  </label>
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    {difficulties.map(diff => (
                      <option key={diff.id} value={diff.id}>{diff.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommendations Section - BEAUTIFULLY FORMATTED, NOT A MODAL */}
          {recommendations && recommendations.text && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl flex items-center justify-center">
                      <HiOutlineSparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        AI-Powered Learning Recommendations
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Based on your skills and career goals
                        {recommendations.timestamp && (
                          <span className="ml-2 text-xs text-gray-400">
                            • {new Date(recommendations.timestamp).toLocaleString()}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowFullRecommendations(!showFullRecommendations)}
                      className="px-3 py-1.5 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                    >
                      {showFullRecommendations ? 'Show Less' : 'View Full'}
                    </button>
                    <button
                      onClick={clearRecommendations}
                      className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      title="Clear recommendations"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {showFullRecommendations && (
                <div className="p-6">
                  {/* Introduction/Summary */}
                  {!parsedRecommendations.length && (
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-6 mb-6">
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                        {recommendations.text.split('\n\n')[0]}
                      </p>
                    </div>
                  )}

                  {/* Recommendations Grid */}
                  <div className="space-y-6">
                    {parsedRecommendations.map((rec, index) => (
                      <div
                        key={index}
                        className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow"
                      >
                        {/* Resource Header */}
                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {rec.title}
                          </h4>
                        </div>

                        {/* Resource Details */}
                        <div className="p-6">
                          {/* Metadata Grid */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            {rec.fields['type'] && (
                              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Type</p>
                                <p className="font-medium text-gray-900 dark:text-white">{rec.fields['type']}</p>
                              </div>
                            )}
                            {rec.fields['platform'] && (
                              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Platform</p>
                                <p className="font-medium text-gray-900 dark:text-white">{rec.fields['platform']}</p>
                              </div>
                            )}
                            {rec.fields['duration'] && (
                              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Duration</p>
                                <p className="font-medium text-gray-900 dark:text-white">{rec.fields['duration']}</p>
                              </div>
                            )}
                            {rec.fields['difficulty'] && (
                              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Difficulty</p>
                                <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${
                                  rec.fields['difficulty'].toLowerCase().includes('beginner') ? 'bg-green-100 text-green-700' :
                                  rec.fields['difficulty'].toLowerCase().includes('intermediate') ? 'bg-yellow-100 text-yellow-700' :
                                  rec.fields['difficulty'].toLowerCase().includes('advanced') ? 'bg-red-100 text-red-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {rec.fields['difficulty']}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Price */}
                          {rec.fields['price'] && (
                            <div className="mb-4">
                              <span className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium ${
                                rec.fields['price'].toLowerCase().includes('free') 
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                  : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                              }`}>
                                {rec.fields['price']}
                              </span>
                            </div>
                          )}

                          {/* Description */}
                          {rec.description && (
                            <div className="mb-4">
                              <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</h5>
                              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                                {rec.description}
                              </p>
                            </div>
                          )}

                          {/* Skills */}
                          {rec.fields['skills'] && (
                            <div>
                              <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Skills you'll gain</h5>
                              <div className="flex flex-wrap gap-2">
                                {rec.fields['skills'].split(',').map((skill, i) => (
                                  <span
                                    key={i}
                                    className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-lg text-xs font-medium"
                                  >
                                    {skill.trim()}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary Note */}
                  <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
                    <p className="text-sm text-indigo-700 dark:text-indigo-300">
                      💡 These recommendations are personalized based on your profile. Start exploring the resources that best match your goals!
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Resources Grid */}
          {resources.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((resource) => (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden group"
                >
                  {/* Resource Header with Gradient */}
                  <div className={`h-2 ${
                    resource.difficulty === 'beginner' ? 'bg-green-500' :
                    resource.difficulty === 'intermediate' ? 'bg-yellow-500' :
                    resource.difficulty === 'advanced' ? 'bg-red-500' :
                    'bg-indigo-500'
                  }`}></div>

                  <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-3 rounded-xl ${
                          resource.is_free 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                        }`}>
                          {getTypeIcon(resource.type)}
                        </div>
                        <div>
                          <span className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-medium border ${getDifficultyColor(resource.difficulty)}`}>
                            {getDifficultyIcon(resource.difficulty)}
                            <span className="capitalize">{resource.difficulty}</span>
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleBookmark(resource.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            bookmarked.includes(resource.id)
                              ? 'text-red-600 bg-red-100 dark:bg-red-900/30'
                              : 'text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                          }`}
                          title={bookmarked.includes(resource.id) ? 'Remove bookmark' : 'Add bookmark'}
                        >
                          <FiHeart className="w-4 h-4" fill={bookmarked.includes(resource.id) ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          onClick={() => handleComplete(resource.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            completed.includes(resource.id)
                              ? 'text-green-600 bg-green-100 dark:bg-green-900/30'
                              : 'text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                          }`}
                          title={completed.includes(resource.id) ? 'Mark as incomplete' : 'Mark as complete'}
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="font-semibold text-xl text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {resource.title}
                    </h3>
                    
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                      {resource.description}
                    </p>

                    {/* Tags */}
                    {resource.tags && resource.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {resource.tags.slice(0, 4).map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-lg"
                          >
                            {tag}
                          </span>
                        ))}
                        {resource.tags.length > 4 && (
                          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-lg">
                            +{resource.tags.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Metadata */}
                    <div className="space-y-2 mb-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Platform</span>
                        <span className="font-medium text-gray-900 dark:text-white">{resource.platform}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Duration</span>
                        <span className="font-medium text-gray-900 dark:text-white">{resource.duration}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Rating</span>
                        <div className="flex items-center">
                          <FiStar className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
                          <span className="font-medium text-gray-900 dark:text-white">{resource.rating || '4.5'}</span>
                        </div>
                      </div>

                      {resource.students && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 dark:text-gray-400">Students</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {typeof resource.students === 'number' ? resource.students.toLocaleString() : resource.students}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Price</span>
                        <span className={`font-medium ${
                          resource.is_free 
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-gray-900 dark:text-white'
                        }`}>
                          {resource.is_free ? 'Free' : resource.price || 'Paid'}
                        </span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {resource.type === 'book' 
                          ? `by ${resource.author || 'Unknown'}`
                          : `by ${resource.instructor || resource.platform}`}
                      </p>
                      <a
                        href={resource.url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium"
                      >
                        <span className="text-sm">Learn</span>
                        <FiExternalLink className="w-4 h-4 ml-1" />
                      </a>
                    </div>

                    {/* Completed Badge */}
                    {completed.includes(resource.id) && (
                      <div className="absolute top-3 right-3">
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-lg border border-green-200 dark:border-green-800">
                          Completed
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-2xl flex items-center justify-center mb-6">
                <FiBookOpen className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                No resources found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                {searchQuery || selectedCategory !== 'all' || selectedType !== 'all' || selectedDifficulty !== 'all'
                  ? 'No resources match your current filters. Try adjusting your search.'
                  : 'Start exploring learning resources to advance your skills'}
              </p>
              {(searchQuery || selectedCategory !== 'all' || selectedType !== 'all' || selectedDifficulty !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSelectedType('all');
                    setSelectedDifficulty('all');
                  }}
                  className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-lg"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LearningPage;