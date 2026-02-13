// API Base URL - Spring Boot backend
export const API_BASE_URL = 'http://localhost:8080';

// User Roles (matching backend)
export const ROLES = {
  ADMIN: 'ROLE_ADMIN',
  USER: 'ROLE_USER',
};

// Claim Status
export const CLAIM_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

// Payment Status
export const PAYMENT_STATUS = {
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  PENDING: 'PENDING',
};

// Policy Types
export const POLICY_TYPES = {
  HEALTH: 'Health Insurance',
  LIFE: 'Life Insurance',
  AUTO: 'Auto Insurance',
  HOME: 'Home Insurance',
  TRAVEL: 'Travel Insurance',
};

// Storage Keys
export const STORAGE_KEYS = {
  USER: 'insurance_user',
  TOKEN: 'insurance_token',
};


// Add these exports
export const TICKET_TYPES = {
  ISSUE: 'ISSUE',
  POLICY_CHANGE: 'POLICY_CHANGE',
};

export const TICKET_STATUS = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
};