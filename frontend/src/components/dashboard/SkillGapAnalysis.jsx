import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiTarget,
  FiTrendingUp,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiBookOpen,
  FiZap,
  FiBarChart2,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import toast from 'react-hot-toast';

const SkillGapAnalysis = ({ analysis, onFocusSkill, isLoading }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All Skills' },
    { id: 'strong', label: 'Strong Skills' },
    { id: 'developing', label: 'Developing' },
    { id: 'missing', label: 'Missing' },
  ];

  const getSkillLevelColor = (level) => {
    switch (level) {
      case 'expert':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800';
      case 'advanced':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'intermediate':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      case 'beginner':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"></div>
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"></div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
        <div className="w-16 h-16 mx-auto bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-4">
          <FiBarChart2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Analysis Available
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Complete your profile and set career goals to see skill gap analysis
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Match Score */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Target Role: {analysis.target_role}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {analysis.target_industry || 'Technology'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 dark:text-gray-400">Overall Match</p>
            <p className={`text-3xl font-bold ${getMatchScoreColor(analysis.match_score)}`}>
              {analysis.match_score}%
            </p>
          </div>
        </div>
        <div className="h-3 bg-white/50 dark:bg-gray-700/50 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              analysis.match_score >= 80 ? 'bg-green-500' :
              analysis.match_score >= 60 ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{ width: `${analysis.match_score}%` }}
          />
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedCategory === cat.id
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Skills Grid */}
      <div className="space-y-4">
        {/* Current Skills */}
        {analysis.current_skills && analysis.current_skills.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FiCheckCircle className="w-5 h-5 text-green-500 mr-2" />
              Current Skills ({analysis.current_skills.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {analysis.current_skills
                .filter(skill => {
                  if (selectedCategory === 'all') return true;
                  if (selectedCategory === 'strong') return skill.level === 'expert' || skill.level === 'advanced';
                  if (selectedCategory === 'developing') return skill.level === 'intermediate' || skill.level === 'beginner';
                  return false;
                })
                .map((skill, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                  >
                    <div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {skill.name}
                      </span>
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${getSkillLevelColor(skill.level)}`}>
                        {skill.level}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {skill.years || 0}y
                    </span>
                  </motion.div>
                ))}
            </div>
          </div>
        )}

        {/* Skill Gaps */}
        {analysis.skill_gaps && analysis.skill_gaps.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FiAlertCircle className="w-5 h-5 text-yellow-500 mr-2" />
              Skills to Develop ({analysis.skill_gaps.length})
            </h4>
            <div className="space-y-3">
              {analysis.skill_gaps
                .filter(() => selectedCategory === 'all' || selectedCategory === 'missing')
                .map((skill, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="p-4 border border-yellow-200 dark:border-yellow-800 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h5 className="font-medium text-gray-900 dark:text-white">
                          {skill.name}
                        </h5>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {skill.description}
                        </p>
                      </div>
                      <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-lg text-xs font-medium">
                        Priority {skill.priority}/5
                      </span>
                    </div>

                    {/* Recommended Resources */}
                    {skill.resources && skill.resources.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          Recommended Resources:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {skill.resources.map((resource, j) => (
                            <a
                              key={j}
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 text-xs rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
                            >
                              <FiBookOpen className="w-3 h-3 mr-1" />
                              {resource.title}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Focus Button */}
                    <button
                      onClick={() => onFocusSkill?.(skill)}
                      className="mt-3 text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center"
                    >
                      <FiZap className="w-4 h-4 mr-1" />
                      Focus on this skill
                    </button>
                  </motion.div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Market Insights */}
      {analysis.market_insights && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-6">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <HiOutlineSparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-2" />
            Market Insights
          </h4>
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
            {analysis.market_insights.summary}
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400">Demand Trend</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {analysis.market_insights.demand_trend}
              </p>
            </div>
            <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400">Avg. Salary</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {analysis.market_insights.average_salary}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillGapAnalysis;

