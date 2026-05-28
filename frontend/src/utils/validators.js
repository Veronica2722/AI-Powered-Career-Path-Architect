// Email Validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password Validation
export const isValidPassword = (password) => {
  return password?.length >= 8;
};

export const hasUpperCase = (str) => /[A-Z]/.test(str);
export const hasLowerCase = (str) => /[a-z]/.test(str);
export const hasNumber = (str) => /[0-9]/.test(str);
export const hasSpecialChar = (str) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(str);

export const getPasswordStrength = (password) => {
  if (!password) return 0;
  
  let strength = 0;
  if (password.length >= 8) strength += 25;
  if (hasUpperCase(password)) strength += 25;
  if (hasLowerCase(password)) strength += 25;
  if (hasNumber(password)) strength += 25;
  if (hasSpecialChar(password)) strength += 25;
  
  return Math.min(strength, 100);
};

export const getPasswordStrengthLabel = (strength) => {
  if (strength < 25) return 'Very Weak';
  if (strength < 50) return 'Weak';
  if (strength < 75) return 'Medium';
  if (strength < 100) return 'Strong';
  return 'Very Strong';
};

// URL Validation
export const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const isValidLinkedInUrl = (url) => {
  const linkedInRegex = /^https?:\/\/(www\.)?linkedin\.com\/.*$/;
  return linkedInRegex.test(url);
};

export const isValidGithubUrl = (url) => {
  const githubRegex = /^https?:\/\/(www\.)?github\.com\/.*$/;
  return githubRegex.test(url);
};

// Phone Validation
export const isValidPhone = (phone) => {
  const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,5}[-\s\.]?[0-9]{1,5}$/;
  return phoneRegex.test(phone);
};

// Name Validation
export const isValidName = (name) => {
  return name?.length >= 2 && /^[a-zA-Z\s-']+$/.test(name);
};

// Year Validation
export const isValidYear = (year) => {
  const currentYear = new Date().getFullYear();
  return year >= 1900 && year <= currentYear + 10;
};

// Experience Validation
export const isValidExperience = (years) => {
  return years >= 0 && years <= 50;
};

// File Validation
export const isValidFileType = (file, allowedTypes) => {
  return allowedTypes.includes(file.type);
};

export const isValidFileSize = (file, maxSize) => {
  return file.size <= maxSize;
};

// Form Validation
export const validateRequired = (value) => {
  return !!value && value.toString().trim().length > 0;
};

export const validateMinLength = (value, min) => {
  return value?.length >= min;
};

export const validateMaxLength = (value, max) => {
  return value?.length <= max;
};

export const validateRange = (value, min, max) => {
  return value >= min && value <= max;
};

// Date Validation
export const isValidDate = (date) => {
  const d = new Date(date);
  return d instanceof Date && !isNaN(d);
};

export const isFutureDate = (date) => {
  return new Date(date) > new Date();
};

export const isPastDate = (date) => {
  return new Date(date) < new Date();
};

export const isDateAfter = (date1, date2) => {
  return new Date(date1) > new Date(date2);
};

export const isDateBefore = (date1, date2) => {
  return new Date(date1) < new Date(date2);
};
