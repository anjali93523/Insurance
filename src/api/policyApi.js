import axiosInstance from './axiosInstance';

// ============================================
// OPTION B: Dummy Data Mode (Backend Ready)
// Set to false when backend is running
// ============================================
const USE_DUMMY_DATA = true;

// Dummy policies matching backend Policy model structure
let dummyPolicies = [
  {
    id: 1,
    policyNumber: 'POL1001',
    policyType: 'Health',
    coverageAmount: 100000.0,
    premiumAmount: 500.0,
    status: 'ACTIVE',
    userId: null, // Available for purchase
    name: 'Basic Health Cover',
    description: 'Comprehensive health coverage for individuals'
  },
  {
    id: 2,
    policyNumber: 'POL1002',
    policyType: 'Life',
    coverageAmount: 500000.0,
    premiumAmount: 1200.0,
    status: 'ACTIVE',
    userId: null,
    name: 'Term Life Insurance',
    description: 'Term life insurance with guaranteed benefits'
  },
  {
    id: 3,
    policyNumber: 'POL1003',
    policyType: 'Vehicle',
    coverageAmount: 50000.0,
    premiumAmount: 300.0,
    status: 'ACTIVE',
    userId: null,
    name: 'Comprehensive Auto',
    description: 'Full coverage for your vehicle including theft and damage'
  },
  {
    id: 4,
    policyNumber: 'POL1004',
    policyType: 'Home',
    coverageAmount: 250000.0,
    premiumAmount: 800.0,
    status: 'ACTIVE',
    userId: null,
    name: 'Home Protection Plan',
    description: 'Protect your home against natural disasters and theft'
  },
  {
    id: 5,
    policyNumber: 'POL1005',
    policyType: 'Travel',
    coverageAmount: 25000.0,
    premiumAmount: 150.0,
    status: 'ACTIVE',
    userId: null,
    name: 'Travel Guard',
    description: 'Travel insurance covering medical emergencies abroad'
  }
];

// User purchased policies (simulates policies assigned to users)
let userPolicies = [];

// Helper to simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ============================================
// GET /api/policies - Get all policies
// ============================================
export const getAllPolicies = async () => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    return [...dummyPolicies];
  }
  
  const response = await axiosInstance.get('/api/policies');
  return response.data;
};

// ============================================
// GET /api/policies/{id} - Get policy by ID
// ============================================
export const getPolicyById = async (id) => {
  if (USE_DUMMY_DATA) {
    await delay(200);
    const policy = dummyPolicies.find(p => p.id === parseInt(id));
    if (!policy) {
      throw new Error('Policy not found');
    }
    return policy;
  }
  
  const response = await axiosInstance.get(`/api/policies/${id}`);
  return response.data;
};

// ============================================
// GET /api/policies/user/{userId} - Get user's policies
// ============================================
export const getPoliciesByUserId = async (userId) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    return userPolicies.filter(p => p.userId === parseInt(userId) || p.userId === userId);
  }
  
  const response = await axiosInstance.get(`/api/policies/user/${userId}`);
  return response.data;
};

// ============================================
// POST /api/policies - Create new policy
// ============================================
export const createPolicy = async (policyData) => {
  if (USE_DUMMY_DATA) {
    await delay(400);
    const newPolicy = {
      id: Date.now(),
      policyNumber: policyData.policyNumber || `POL${Date.now()}`,
      policyType: policyData.policyType,
      coverageAmount: parseFloat(policyData.coverageAmount),
      premiumAmount: parseFloat(policyData.premiumAmount),
      status: policyData.status || 'ACTIVE',
      userId: policyData.userId || null,
      name: policyData.name || `${policyData.policyType} Policy`,
      description: policyData.description || ''
    };
    dummyPolicies.push(newPolicy);
    return newPolicy;
  }
  
  const response = await axiosInstance.post('/api/policies', policyData);
  return response.data;
};

// ============================================
// PUT /api/policies/{id} - Update policy
// ============================================
export const updatePolicy = async (id, policyData) => {
  if (USE_DUMMY_DATA) {
    await delay(400);
    const index = dummyPolicies.findIndex(p => p.id === parseInt(id));
    if (index === -1) {
      throw new Error('Policy not found');
    }
    const updatedPolicy = {
      ...dummyPolicies[index],
      ...policyData,
      id: parseInt(id),
      coverageAmount: parseFloat(policyData.coverageAmount),
      premiumAmount: parseFloat(policyData.premiumAmount)
    };
    dummyPolicies[index] = updatedPolicy;
    return updatedPolicy;
  }
  
  const response = await axiosInstance.put(`/api/policies/${id}`, policyData);
  return response.data;
};

// ============================================
// DELETE /api/policies/{id} - Delete policy
// ============================================
export const deletePolicy = async (id) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    const index = dummyPolicies.findIndex(p => p.id === parseInt(id));
    if (index === -1) {
      throw new Error('Policy not found');
    }
    dummyPolicies.splice(index, 1);
    return true;
  }
  
  await axiosInstance.delete(`/api/policies/${id}`);
  return true;
};

// ============================================
// Custom: Purchase policy (assign to user)
// ============================================
export const purchasePolicy = async (policyId, userId, paymentStatus) => {
  if (USE_DUMMY_DATA) {
    await delay(500);
    const policy = dummyPolicies.find(p => p.id === parseInt(policyId));
    if (!policy) {
      throw new Error('Policy not found');
    }
    
    // Create a purchased policy instance for the user
    const purchasedPolicy = {
      ...policy,
      id: Date.now(),
      policyNumber: `POL${Date.now()}`,
      userId: parseInt(userId) || userId,
      purchaseDate: new Date().toISOString(),
      paymentStatus: paymentStatus,
      status: paymentStatus === 'SUCCESS' ? 'ACTIVE' : 'PENDING'
    };
    
    userPolicies.push(purchasedPolicy);
    return purchasedPolicy;
  }
  
  // When backend is ready, this would be a POST to purchase endpoint
  const response = await axiosInstance.post('/api/policies/purchase', {
    policyId,
    userId,
    paymentStatus
  });
  return response.data;
};

// ============================================
// Get available policies (not purchased)
// ============================================
export const getAvailablePolicies = async () => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    // Return policies that are templates (userId is null)
    return dummyPolicies.filter(p => p.userId === null && p.status === 'ACTIVE');
  }
  
  const response = await axiosInstance.get('/api/policies/available');
  return response.data;
};

// ============================================
// Export all functions as default object too
// ============================================
const policyApi = {
  getAllPolicies,
  getPolicyById,
  getPoliciesByUserId,
  createPolicy,
  updatePolicy,
  deletePolicy,
  purchasePolicy,
  getAvailablePolicies
};

export default policyApi;
