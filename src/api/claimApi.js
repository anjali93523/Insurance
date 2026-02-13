import axiosInstance from './axiosInstance';

// ============================================
// Dummy Data Mode - Set to false when backend is ready
// ============================================
const USE_DUMMY_DATA = true;

// Dummy claims data
let dummyClaims = [
  {
    id: 1,
    claimNumber: 'CLM1001',
    policyId: 1,
    policyNumber: 'POL1001',
    policyType: 'Health',
    userId: 2,
    username: 'user',
    description: 'Hospital admission for surgery',
    claimAmount: 15000.0,
    status: 'PENDING',
    submissionDate: '2024-01-15T10:30:00',
    processedDate: null,
    remarks: ''
  }
];

// Helper to simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ============================================
// GET /api/claims - Get all claims (Admin)
// ============================================
export const getAllClaims = async () => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    return [...dummyClaims];
  }
  
  const response = await axiosInstance.get('/api/claims');
  return response.data;
};

// ============================================
// GET /api/claims/{id} - Get claim by ID
// ============================================
export const getClaimById = async (id) => {
  if (USE_DUMMY_DATA) {
    await delay(200);
    const claim = dummyClaims.find(c => c.id === parseInt(id));
    if (!claim) {
      throw new Error('Claim not found');
    }
    return claim;
  }
  
  const response = await axiosInstance.get(`/api/claims/${id}`);
  return response.data;
};

// ============================================
// GET /api/claims/user/{userId} - Get user's claims
// ============================================
export const getClaimsByUserId = async (userId) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    return dummyClaims.filter(c => c.userId === parseInt(userId) || c.userId === userId);
  }
  
  const response = await axiosInstance.get(`/api/claims/user/${userId}`);
  return response.data;
};

// ============================================
// POST /api/claims - Submit new claim
// ============================================
export const submitClaim = async (claimData) => {
  if (USE_DUMMY_DATA) {
    await delay(400);
    const newClaim = {
      id: Date.now(),
      claimNumber: `CLM${Date.now()}`,
      policyId: claimData.policyId,
      policyNumber: claimData.policyNumber || `POL${claimData.policyId}`,
      policyType: claimData.policyType || 'General',
      userId: claimData.userId,
      username: claimData.username || 'user',
      description: claimData.description,
      claimAmount: parseFloat(claimData.claimAmount),
      status: 'PENDING',
      submissionDate: new Date().toISOString(),
      processedDate: null,
      remarks: ''
    };
    dummyClaims.push(newClaim);
    return newClaim;
  }
  
  const response = await axiosInstance.post('/api/claims', claimData);
  return response.data;
};

// ============================================
// PUT /api/claims/{id} - Update claim
// ============================================
export const updateClaim = async (id, claimData) => {
  if (USE_DUMMY_DATA) {
    await delay(400);
    const index = dummyClaims.findIndex(c => c.id === parseInt(id));
    if (index === -1) {
      throw new Error('Claim not found');
    }
    dummyClaims[index] = {
      ...dummyClaims[index],
      ...claimData
    };
    return dummyClaims[index];
  }
  
  const response = await axiosInstance.put(`/api/claims/${id}`, claimData);
  return response.data;
};

// ============================================
// PUT /api/claims/{id}/process - Approve/Reject claim (Admin)
// ============================================
export const processClaim = async (id, status, remarks = '') => {
  if (USE_DUMMY_DATA) {
    await delay(400);
    const index = dummyClaims.findIndex(c => c.id === parseInt(id));
    if (index === -1) {
      throw new Error('Claim not found');
    }
    dummyClaims[index] = {
      ...dummyClaims[index],
      status: status, // 'APPROVED' or 'REJECTED'
      processedDate: new Date().toISOString(),
      remarks: remarks
    };
    return dummyClaims[index];
  }
  
  const response = await axiosInstance.put(`/api/claims/${id}/process`, {
    status,
    remarks
  });
  return response.data;
};

// ============================================
// DELETE /api/claims/{id} - Delete claim
// ============================================
export const deleteClaim = async (id) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    const index = dummyClaims.findIndex(c => c.id === parseInt(id));
    if (index === -1) {
      throw new Error('Claim not found');
    }
    dummyClaims.splice(index, 1);
    return true;
  }
  
  await axiosInstance.delete(`/api/claims/${id}`);
  return true;
};

// ============================================
// Export all functions as default object too
// ============================================
const claimApi = {
  getAllClaims,
  getClaimById,
  getClaimsByUserId,
  submitClaim,
  updateClaim,
  processClaim,
  deleteClaim
};

export default claimApi;
