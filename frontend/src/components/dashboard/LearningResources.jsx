import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiBookOpen,
  FiPlayCircle,
  FiFileText,
  FiVideo,
  FiAward,
  FiClock,
  FiStar,
  FiExternalLink,
  FiFilter,
  FiSearch,
  FiBookmark,
  FiCheckCircle,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import toast from 'react-hot-toast';

const LearningResources = ({ resources = [], onBookmark, onComplete }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [bookmarked, setBookmarked] = useState([]);

  const resourceTypes = [
    { id: 'all', label: 'All', icon: FiBookOpen },
    { id: 'course', label: 'Courses', icon: FiPlayCircle },
    { id: 'book', label: 'Books', icon: FiBookOpen },
    { id: 'article', label: 'Articles', icon: FiFileText },
    { id: 'video', label: 'Videos', icon: FiVideo },
    { id: 'certification', label: 'Certifications', icon: FiAward },
  ];

  const difficulties = [
    { id: 'all', label: 'All Levels' },
    { id: 'beginner', label: 'Beginner' },
    { id: 'intermediate', label: 'Intermediate' },
    { id: 'advanced', label: 'Advanced' },
  ];

  const getTypeIcon = (type) => {
    const found = resourceTypes.find(t => t.id === type);
    return found?.icon || FiBookOpen;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const handleBookmark = (resourceId) => {
    const newBookmarked = bookmarked.includes(resourceId)
      ? bookmarked.filter(id => id !== resourceId)
      : [...bookmarked, resourceId];
    
    setBookmarked(newBookmarked);
    onBookmark?.(resourceId);
    toast.success(bookmarked.includes(resourceId) ? 'Removed bookmark' : 'Bookmarked');
  };

  const handleComplete = (resourceId) => {
    onComplete?.(resourceId);
    toast.success('Marked as completed! 🎉');
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedType === 'all' || resource.type === selectedType;
    const matchesDifficulty = selectedDifficulty === 'all' || resource.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesType && matchesDifficulty;
  });

  if (!resources || resources.length === 0) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
        <div className="w-16 h-16 mx-auto bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-4">
          <FiBookOpen className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Learning Resources
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Complete your profile to get personalized learning recommendations
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resources..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {resourceTypes.map(type => (
              <option key={type.id} value={type.id}>{type.label}</option>
            ))}
          </select>

          {/* Difficulty Filter */}
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {difficulties.map(diff => (
              <option key={diff.id} value={diff.id}>{diff.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => {
          const TypeIcon = getTypeIcon(resource.type);
          const isBookmarked = bookmarked.includes(resource.id);

          return (
            <motion.div
              key={resource.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all group"
            >
              {/* Resource Header */}
              <div className="h-2 bg-gradient-to-r from-indigo-600 to-purple-600" />

              <div className="p-6">
                {/* Type Badge and Actions */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className={`p-2 rounded-lg ${
                      resource.isFree || resource.is_free
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                        : 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                    }`}>
                      <TypeIcon className="w-4 h-4" />
                    </div>
                    {resource.difficulty && (
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getDifficultyColor(resource.difficulty)}`}>
                        {resource.difficulty}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleBookmark(resource.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isBookmarked
                          ? 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30'
                          : 'text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                      }`}
                    >
                      <FiBookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>

                {/* Title and Description */}
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2">
                  {resource.title}
                </h3>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                  {resource.description}
                </p>

                {/* Metadata */}
                <div className="space-y-2 mb-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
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

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Price</span>
                    <span className={`font-medium ${
                      resource.isFree || resource.is_free
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-gray-900 dark:text-white'
                    }`}>
                      {resource.isFree || resource.is_free ? 'Free' : resource.price || 'Paid'}
                    </span>
                  </div>
                </div>

                {/* Tags */}
                {resource.tags && resource.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {resource.tags.slice(0, 3).map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-lg"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium text-sm"
                  >
                    Learn More
                    <FiExternalLink className="w-4 h-4 ml-1" />
                  </a>
                  
                  <button
                    onClick={() => handleComplete(resource.id)}
                    className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <FiCheckCircle className="w-3 h-3 mr-1" />
                    Complete
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
          <p className="text-gray-600 dark:text-gray-400">No resources match your filters</p>
        </div>
      )}
    </div>
  );
};

export default LearningResources;

