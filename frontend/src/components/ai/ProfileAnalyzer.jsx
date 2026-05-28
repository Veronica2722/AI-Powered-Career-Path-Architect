import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiUser,
  FiAward,
  FiTarget,
  FiTrendingUp,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiZap,
  FiBarChart2,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import toast from 'react-hot-toast';

const ProfileAnalyzer = ({ profile, onAnalyze, analysis, isLoading }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    try {
      setIsAnalyzing(true);
      await onAnalyze?.(profile);
    } catch (error) {
      toast.error('Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-900/30';
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  if (!profile) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
        <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
          <FiUser className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Profile Data
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Complete your profile to get AI-powered analysis
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Analysis Button */}
      {!analysis && !isLoading && (
        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center justify-center"
        >
          <HiOutlineSparkles className="w-5 h-5 mr-2" />
          {isAnalyzing ? 'Analyzing...' : 'Analyze My Profile'}
        </button>
      )}

      {/* Loading State */}
      {(isLoading || isAnalyzing) && (
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 animate-pulse"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
      )}

      {/* Analysis Results */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Overall Score */}
          <div className={`p-6 ${getScoreBg(analysis.overallScore || analysis.overall_score)} rounded-xl`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Profile Strength
              </span>
              <span className={`text-2xl font-bold ${getScoreColor(analysis.overallScore || analysis.overall_score)}`}>
                {analysis.overallScore || analysis.overall_score || 0}%
              </span>
            </div>
            <div className="h-3 bg-white/50 dark:bg-gray-700/50 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  (analysis.overallScore || analysis.overall_score) >= 80 ? 'bg-green-500' :
                  (analysis.overallScore || analysis.overall_score) >= 60 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${analysis.overallScore || analysis.overall_score || 0}%` }}
              />
            </div>
          </div>

          {/* Strengths */}
          {analysis.strengths && analysis.strengths.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <FiCheckCircle className="w-5 h-5 text-green-500 mr-2" />
                Strengths
              </h3>
              <ul className="space-y-3">
                {analysis.strengths.map((strength, i) => (
                  <li key={i} className="flex items-start space-x-3">
                    <FiCheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700 dark:text-gray-300">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Areas for Improvement */}
          {analysis.improvements && analysis.improvements.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <FiAlertCircle className="w-5 h-5 text-yellow-500 mr-2" />
                Areas to Improve
              </h3>
              <ul className="space-y-3">
                {analysis.improvements.map((improvement, i) => (
                  <li key={i} className="flex items-start space-x-3">
                    <FiXCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700 dark:text-gray-300">{improvement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {analysis.recommendations && analysis.recommendations.length > 0 && (
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <HiOutlineSparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-2" />
                AI Recommendations
              </h3>
              <ul className="space-y-3">
                {analysis.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start space-x-3">
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                    <span className="text-gray-700 dark:text-gray-300">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skills Analysis */}
          {analysis.skills && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <FiAward className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-2" />
                Skills Analysis
              </h3>
              <div className="space-y-4">
                {analysis.skills.map((skill, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700 dark:text-gray-300">{skill.name}</span>
                      <span className={`font-medium ${
                        skill.level >= 80 ? 'text-green-600 dark:text-green-400' :
                        skill.level >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                        'text-red-600 dark:text-red-400'
                      }`}>
                        {skill.level}%
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          skill.level >= 80 ? 'bg-green-500' :
                          skill.level >= 60 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default ProfileAnalyzer;

