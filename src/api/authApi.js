import axiosInstance from './axiosInstance.js';
import { getUserFromToken, isTokenExpired } from '../utils/jwtUtils.js';
import { dummyUsers } from '../utils/dummyData.js';

// Flag to switch between dummy data and real API
// Set to false when backend is ready
const USE_DUMMY_DATA = true;

// Simulate API delay for dummy data
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Auth API Service
 * Handles all authentication-related API calls
 */
export const authApi = {
  
  /**
   * Login user
   * Backend: POST /api/users/login
   * Request: { username: string, password: string }
   * Response: JWT token string (plain text)
   * 
   * @param {string} username - User's username
   * @param {string} password - User's password
   * @returns {Promise<{user: object, token: string}>}
   */
  async login(username, password) {
    if (USE_DUMMY_DATA) {
      await delay(800);
      
      // Check against dummy users (using username field as email for compatibility)
      const user = dummyUsers.find(
        u => (u.email === username || u.username === username) && u.password === password
      );
      
      if (!user) {
        throw new Error('Invalid credentials');
      }
      
      // Create mock user object
      const userData = {
        username: user.username || user.email.split('@')[0],
        role: user.role === 'ADMIN' ? 'ROLE_ADMIN' : 'ROLE_USER',
        name: user.name,
        email: user.email,
      };
      
      return {
        user: userData,
        token: `dummy-jwt-token-${Date.now()}`,
      };
    }
    
    // Real API call to Spring Boot backend
    // POST /api/users/login
    // Body: { username, password }
    // Returns: JWT token as plain string
    const response = await axiosInstance.post('/api/users/login', {
      username,
      password,
    });
    
    // Backend returns JWT token directly as string
    const token = response.data;
    
    if (!token || typeof token !== 'string') {
      throw new Error('Invalid response from server');
    }
    
    // Decode JWT to get user info
    const userInfo = getUserFromToken(token);
    
    if (!userInfo) {
      throw new Error('Invalid token received');
    }
    
    // Check if token is already expired
    if (isTokenExpired(token)) {
      throw new Error('Received expired token');
    }
    
    return {
      user: {
        username: userInfo.username,
        role: userInfo.role,
        name: userInfo.username, // Backend doesn't return name, use username
      },
      token,
    };
  },

  /**
   * Register new user
   * Backend: POST /api/users/register
   * Request: { username: string, password: string }
   * Response: "User registered successfully" (plain text)
   * 
   * @param {object} data - Registration data
   * @param {string} data.username - Username
   * @param {string} data.password - Password
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async register(data) {
    if (USE_DUMMY_DATA) {
      await delay(800);
      
      // Check if username already exists
      const exists = dummyUsers.some(
        u => u.email === data.username || u.username === data.username
      );
      
      if (exists) {
        throw new Error('Username already exists');
      }
      
      return {
        success: true,
        message: 'User registered successfully',
      };
    }
    
    // Real API call to Spring Boot backend
    // POST /api/users/register
    // Body: { username, password }
    // Returns: "User registered successfully" as plain string
    const response = await axiosInstance.post('/api/users/register', {
      username: data.username,
      password: data.password,
    });
    
    return {
      success: true,
      message: response.data || 'User registered successfully',
    };
  },

  /**
   * Verify token and get user info
   * Backend: GET /api/users/secure
   * Headers: Authorization: Bearer <token>
   * Response: String message with user info
   * 
   * @returns {Promise<{valid: boolean, message: string}>}
   */
  async verifyToken() {
    if (USE_DUMMY_DATA) {
      await delay(300);
      return {
        valid: true,
        message: 'Token is valid',
      };
    }
    
    // Real API call
    // GET /api/users/secure
    // Token is automatically added by axios interceptor
    const response = await axiosInstance.get('/api/users/secure');
    
    return {
      valid: true,
      message: response.data,
    };
  },

  /**
   * Get user by ID
   * Backend: GET /api/users/{id}
   * Response: User object
   * 
   * @param {number} id - User ID
   * @returns {Promise<object>}
   */
  async getUserById(id) {
    if (USE_DUMMY_DATA) {
      await delay(300);
      const user = dummyUsers.find(u => u.id === id.toString());
      if (!user) {
        throw new Error('User not found');
      }
      const { password, ...userData } = user;
      return userData;
    }
    
    // Real API call
    // GET /api/users/{id}
    const response = await axiosInstance.get(`/api/users/${id}`);
    return response.data;
  },

  /**
   * Logout user (client-side only for now)
   * Clears local storage
   * 
   * @returns {Promise<void>}
   */
  async logout() {
    // Currently no backend logout endpoint
    // Just clear client-side storage
    await delay(200);
    return;
  },

  /**
   * Get all users (Admin only)
   * Note: This endpoint may not exist in current backend
   * Using dummy data for now
   * 
   * @returns {Promise<Array>}
   */
  async getAllUsers() {
    if (USE_DUMMY_DATA) {
      await delay(500);
      return dummyUsers
        .filter(u => u.role === 'CUSTOMER' || u.role === 'ROLE_USER')
        .map(({ password, ...user }) => user);
    }
    
    // TODO: Implement when backend endpoint is ready
    // For now, return empty array
    console.warn('getAllUsers: Backend endpoint not implemented yet');
    return [];
  },
};

export default authApi;
