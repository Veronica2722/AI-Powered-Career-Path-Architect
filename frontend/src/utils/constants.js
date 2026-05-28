// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login/',
    REGISTER: '/auth/register/',
    LOGOUT: '/auth/logout/',
    REFRESH: '/auth/token/refresh/',
    VERIFY: '/auth/token/verify/',
  },
  USERS: {
    PROFILE: '/users/profile/',
    UPDATE_PROFILE: '/users/update_profile/',
    SKILLS: '/users/skills/',
    EDUCATION: '/users/education/',
    EXPERIENCE: '/users/experiences/',
    RESUMES: '/users/resumes/',
    GOALS: '/users/career-goals/',
  },
  ROADMAP: {
    LIST: '/roadmap/roadmaps/',
    GENERATE: '/roadmap/roadmaps/generate/',
    STEPS: '/roadmap/steps/',
    RESOURCES: '/roadmap/resources/',
    STATS: '/roadmap/roadmaps/dashboard_stats/',
  },
  AI: {
    ANALYSES: '/ai/analyses/',
    RECOMMENDATIONS: '/ai/recommendations/',
    STATS: '/ai/dashboard/stats/',
  },
};

// Proficiency Levels
export const PROFICIENCY_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
  EXPERT: 'expert',
};

export const PROFICIENCY_LABELS = {
  [PROFICIENCY_LEVELS.BEGINNER]: 'Beginner',
  [PROFICIENCY_LEVELS.INTERMEDIATE]: 'Intermediate',
  [PROFICIENCY_LEVELS.ADVANCED]: 'Advanced',
  [PROFICIENCY_LEVELS.EXPERT]: 'Expert',
};

// Step Types
export const STEP_TYPES = {
  LEARNING: 'learning',
  PROJECT: 'project',
  CERTIFICATION: 'certification',
  NETWORKING: 'networking',
  JOB: 'job',
};

export const STEP_LABELS = {
  [STEP_TYPES.LEARNING]: 'Learning',
  [STEP_TYPES.PROJECT]: 'Project',
  [STEP_TYPES.CERTIFICATION]: 'Certification',
  [STEP_TYPES.NETWORKING]: 'Networking',
  [STEP_TYPES.JOB]: 'Job Application',
};

// Priority Levels
export const PRIORITY_LEVELS = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

// Status Types
export const STATUS_TYPES = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  PAUSED: 'paused',
  ARCHIVED: 'archived',
};

// Difficulty Levels
export const DIFFICULTY_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
};

// File Types
export const ALLOWED_FILE_TYPES = {
  IMAGE: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  DOCUMENT: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

// File Size Limits (in bytes)
export const FILE_SIZE_LIMITS = {
  IMAGE: 5 * 1024 * 1024, // 5MB
  DOCUMENT: 10 * 1024 * 1024, // 10MB
};

// Timeframes
export const TIMEFRAMES = {
  WEEK: 7,
  MONTH: 30,
  QUARTER: 90,
  YEAR: 365,
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  ROADMAP: '/roadmap',
  GOALS: '/goals',
  SKILLS: '/skills',
  LEARNING: '/learning',
  RESUME: '/resume',
  JOBS: '/jobs',
  ANALYTICS: '/analytics',
  PROFILE: '/profile',
  SETTINGS: '/settings',
};

// Theme
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  THEME: 'theme',
  BOOKMARKS: 'bookmarked_resources',
  SAVED_JOBS: 'saved_jobs',
  APPLIED_JOBS: 'applied_jobs',
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER: 'Server error. Please try again later.',
  VALIDATION: 'Please check your input and try again.',
};
