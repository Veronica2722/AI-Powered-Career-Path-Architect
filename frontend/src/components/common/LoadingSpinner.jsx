import React from 'react';
import { motion } from 'framer-motion';
import { HiOutlineSparkles } from 'react-icons/hi';
import { FaGraduationCap, FaUserGraduate } from 'react-icons/fa';

// Main LoadingSpinner Component
const LoadingSpinner = ({ 
  size = 'md', 
  text = 'Loading...', 
  fullScreen = false,
  overlay = false,
  variant = 'graduate' // 'graduate', 'sparkle', 'cap'
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20',
    xxl: 'w-24 h-24',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-10 h-10',
    xxl: 'w-12 h-12',
  };

  // Modern, smooth rotation animation
  const rotateVariants = {
    animate: {
      rotate: 360,
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "linear"
      }
    }
  };

  // Subtle scale pulse for the inner content
  const pulseVariants = {
    animate: {
      scale: [1, 1.05, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  // Elegant fade in/out for text
  const textVariants = {
    initial: { opacity: 0, y: 5 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { 
        delay: 0.2,
        duration: 0.5 
      }
    }
  };

  // Get the appropriate avatar based on variant
  const getAvatar = () => {
    switch(variant) {
      case 'graduate':
        return <FaUserGraduate className="text-indigo-600 dark:text-indigo-400" />;
      case 'cap':
        return <FaGraduationCap className="text-indigo-600 dark:text-indigo-400" />;
      case 'sparkle':
        return <HiOutlineSparkles className="text-indigo-600 dark:text-indigo-400" />;
      default:
        return <FaUserGraduate className="text-indigo-600 dark:text-indigo-400" />;
    }
  };

  const SpinnerContent = () => (
    <div className="flex flex-col items-center justify-center space-y-5">
      {/* Outer spinning ring with gradient */}
      <div className="relative">
        {/* Main spinning circle with gradient border */}
        <motion.div
          variants={rotateVariants}
          animate="animate"
          className={`${sizeClasses[size]} rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-[2px] shadow-xl shadow-indigo-500/20`}
        >
          <div className="w-full h-full bg-white dark:bg-gray-900 rounded-full flex items-center justify-center">
            {/* Inner pulsing avatar/icon */}
            <motion.div
              variants={pulseVariants}
              animate="animate"
              className={`${iconSizes[size]} flex items-center justify-center`}
            >
              {getAvatar()}
            </motion.div>
          </div>
        </motion.div>

        {/* Decorative floating dots */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: 0.2,
          }}
          className="absolute -top-1 -right-1 w-2 h-2 bg-indigo-400 rounded-full"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: 0.6,
          }}
          className="absolute -bottom-1 -left-1 w-2 h-2 bg-purple-400 rounded-full"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: 1.0,
          }}
          className="absolute top-1/2 -right-2 w-1.5 h-1.5 bg-pink-400 rounded-full"
        />
      </div>
      
      {/* Loading text with elegant animation */}
      {text && (
        <motion.div
          variants={textVariants}
          initial="initial"
          animate="animate"
          className="text-center"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium tracking-wide">
            {text}
          </p>
          {/* Subtle progress bar */}
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="h-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full mt-2"
          />
        </motion.div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="relative z-10">
          <SpinnerContent />
        </div>
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-40 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-200 dark:border-gray-700">
          <SpinnerContent />
        </div>
      </div>
    );
  }

  return <SpinnerContent />;
};

// LoadingSkeleton Component - Modern shimmer effect
export const LoadingSkeleton = ({ count = 3, className = '' }) => {
  return (
    <>
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className={`relative overflow-hidden bg-gray-200 dark:bg-gray-700 rounded-xl ${className}`}
        >
          {/* Shimmer effect */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-white/10 to-transparent"
          />
        </div>
      ))}
    </>
  );
};

// LoadingOverlay Component
export const LoadingOverlay = ({ isLoading, children }) => {
  if (!isLoading) return children;
  
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-30 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-200 dark:border-gray-700">
          <LoadingSpinner size="lg" text="Loading content..." />
        </div>
      </div>
      {children}
    </div>
  );
};

// Export all components with enhanced features
export { LoadingSpinner };
export default LoadingSpinner;

// Bonus: Predefined loading spinners for different use cases
export const PageLoader = () => (
  <LoadingSpinner 
    fullScreen 
    size="xl" 
    text="Preparing your career journey..." 
    variant="graduate"
  />
);

export const SectionLoader = () => (
  <LoadingSpinner 
    size="lg" 
    text="Loading section..." 
    variant="cap"
  />
);

export const MiniLoader = () => (
  <LoadingSpinner 
    size="sm" 
    text="" 
    variant="sparkle"
  />
);

export const DashboardLoader = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="space-y-8">
        {/* Header Skeleton */}
        <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-8">
          <div className="h-8 bg-white/20 rounded-lg w-1/4 mb-4 animate-pulse"></div>
          <div className="h-4 bg-white/20 rounded-lg w-2/3 animate-pulse"></div>
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <LoadingSkeleton count={1} className="h-20 w-full" />
            </div>
          ))}
        </div>

        {/* Content Skeleton with loading spinner */}
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Loading your dashboard..." variant="graduate" />
        </div>
      </div>
    </div>
  </div>
);