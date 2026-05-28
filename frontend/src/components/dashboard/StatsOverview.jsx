import React from 'react';
import { motion } from 'framer-motion';
import {
  FiTarget,
  FiTrendingUp,
  FiAward,
  FiClock,
  FiBookOpen,
  FiCheckCircle,
  FiZap,
} from 'react-icons/fi';

const StatsOverview = ({ stats = {} }) => {
  const defaultStats = {
    totalRoadmaps: 0,
    activeRoadmaps: 0,
    completedRoadmaps: 0,
    totalSkills: 0,
    learningHours: 0,
    goalsAchieved: 0,
    weeklyGrowth: 0,
    ...stats
  };

  const statCards = [
    {
      title: 'Active Roadmaps',
      value: defaultStats.activeRoadmaps,
      icon: FiTarget,
      color: 'indigo',
      bg: 'from-indigo-500 to-indigo-600',
      change: `+${defaultStats.weeklyGrowth}%`,
    },
    {
      title: 'Skills Mastered',
      value: defaultStats.totalSkills,
      icon: FiAward,
      color: 'green',
      bg: 'from-green-500 to-green-600',
      change: `+${Math.floor(defaultStats.totalSkills * 0.2)}`,
    },
    {
      title: 'Learning Hours',
      value: defaultStats.learningHours,
      icon: FiClock,
      color: 'purple',
      bg: 'from-purple-500 to-purple-600',
      change: `+${Math.floor(defaultStats.learningHours * 0.1)}h`,
    },
    {
      title: 'Goals Achieved',
      value: defaultStats.goalsAchieved,
      icon: FiCheckCircle,
      color: 'yellow',
      bg: 'from-yellow-500 to-yellow-600',
      change: `/${defaultStats.totalGoals || 10}`,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      {statCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={index}
            variants={itemVariants}
            className={`bg-gradient-to-br ${card.bg} rounded-2xl shadow-lg p-6 text-white relative overflow-hidden group`}
          >
            <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-16 -translate-y-16 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform"></div>
            
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <p className="text-white/80 text-sm font-medium">{card.title}</p>
                <div className="p-2 bg-white/20 rounded-lg">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              
              <div className="flex items-end justify-between">
                <p className="text-3xl font-bold">{card.value}</p>
                <span className="text-sm bg-white/20 px-2 py-1 rounded-lg">
                  {card.change}
                </span>
              </div>

              {/* Progress Ring or Additional Info */}
              {index === 0 && (
                <div className="mt-4 flex items-center space-x-2 text-xs text-white/70">
                  <FiTrendingUp className="w-3 h-3" />
                  <span>{defaultStats.completedRoadmaps} completed</span>
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default StatsOverview;

