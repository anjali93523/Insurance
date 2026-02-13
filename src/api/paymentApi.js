import axiosInstance from './axiosInstance';

// ============================================
// Dummy Data Mode - Set to false when backend is ready
// ============================================
const USE_DUMMY_DATA = true;

// Dummy payments data matching backend Payment model
let dummyPayments = [
  {
    id: 1,
    userId: 2,
    policyId: 1,
    policyNumber: 'POL1001',
    status: 'SUCCESS',
    amount: 500.0,
    transactionReference: 'REF1704876543210',
    createdAt: '2024-01-10T10:30:00'
  },
  {
    id: 2,
    userId: 2,
    policyId: 2,
    policyNumber: 'POL1002',
    status: 'SUCCESS',
    amount: 1200.0,
    transactionReference: 'REF1704956781234',
    createdAt: '2024-01-15T14:20:00'
  }
];

// Helper to simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Payment API Service
 * Backend: Spring Boot Payment Service on port 8080
 * Base endpoint: /api/payments
 * 
 * Backend Payment Model:
 * {
 *   id: Long,
 *   userId: Long,
 *   policyId: Long,
 *   policyNumber: String,
 *   status: PaymentStatus (INITIATED, SUCCESS, FAILED, CANCELLED),
 *   amount: Double,
 *   transactionReference: String,
 *   createdAt: LocalDateTime
 * }
 */

// ============================================
// POST /api/payments/initiate - Initiate payment
// Request: { userId, policyNumber, amount }
// Response: Payment with status INITIATED
// ============================================
export const initiatePayment = async (paymentData) => {
  if (USE_DUMMY_DATA) {
    await delay(800);
    
    // Simulate random payment success/failure (70% success rate)
    const isSuccess = Math.random() > 0.3;
    
    const newPayment = {
      id: Date.now(),
      userId: paymentData.userId,
      policyId: null, // Backend doesn't use this, uses policyNumber
      policyNumber: paymentData.policyNumber,
      status: 'INITIATED',
      amount: parseFloat(paymentData.amount),
      transactionReference: `REF${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    dummyPayments.push(newPayment);
    
    // Auto-update status after delay (simulating payment gateway)
    setTimeout(() => {
      const index = dummyPayments.findIndex(p => p.id === newPayment.id);
      if (index !== -1) {
        dummyPayments[index].status = isSuccess ? 'SUCCESS' : 'FAILED';
      }
    }, 2000);
    
    return newPayment;
  }
  
  // Real API call
  // POST /api/payments/initiate
  // Body: { userId, policyNumber, amount }
  const response = await axiosInstance.post('/api/payments/initiate', {
    userId: paymentData.userId,
    policyNumber: paymentData.policyNumber,
    amount: paymentData.amount
  });
  return response.data;
};

// ============================================
// PATCH /api/payments/{paymentId}/status - Update payment status
// Query param: status (INITIATED, SUCCESS, FAILED, CANCELLED)
// Response: Updated Payment
// ============================================
export const updatePaymentStatus = async (paymentId, status) => {
  if (USE_DUMMY_DATA) {
    await delay(400);
    const index = dummyPayments.findIndex(p => p.id === parseInt(paymentId));
    if (index === -1) {
      throw new Error('Payment not found');
    }
    dummyPayments[index].status = status;
    return dummyPayments[index];
  }
  
  // Real API call
  // PATCH /api/payments/{paymentId}/status?status={status}
  const response = await axiosInstance.patch(
    `/api/payments/${paymentId}/status`,
    null,
    { params: { status } }
  );
  return response.data;
};

// ============================================
// GET /api/payments/user/{userId} - Get user's payments
// Response: List<Payment>
// ============================================
export const getUserPayments = async (userId) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    return dummyPayments.filter(p => p.userId === parseInt(userId) || p.userId === userId);
  }
  
  // Real API call
  // GET /api/payments/user/{userId}
  const response = await axiosInstance.get(`/api/payments/user/${userId}`);
  return response.data;
};

// ============================================
// GET /api/payments/user/{userId}/policy/{policyNumber} - Get payment for specific policy
// Response: Payment (latest for user + policy)
// ============================================
export const getUserPaymentForPolicy = async (userId, policyNumber) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    const payments = dummyPayments.filter(p => 
      (p.userId === parseInt(userId) || p.userId === userId) && 
      p.policyNumber === policyNumber
    );
    
    if (payments.length === 0) {
      return null;
    }
    
    // Return latest payment
    return payments.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }
  
  // Real API call
  // GET /api/payments/user/{userId}/policy/{policyNumber}
  const response = await axiosInstance.get(`/api/payments/user/${userId}/policy/${policyNumber}`);
  return response.data;
};

// ============================================
// GET /api/payments/{paymentId} - Get payment by ID
// Response: Payment
// ============================================
export const getPaymentById = async (paymentId) => {
  if (USE_DUMMY_DATA) {
    await delay(200);
    const payment = dummyPayments.find(p => p.id === parseInt(paymentId));
    if (!payment) {
      throw new Error('Payment not found');
    }
    return payment;
  }
  
  // Real API call
  // GET /api/payments/{paymentId}
  const response = await axiosInstance.get(`/api/payments/${paymentId}`);
  return response.data;
};

// ============================================
// Get all payments (Admin) - This endpoint might not exist in backend
// Using getUserPayments for all users as fallback
// ============================================
export const getAllPayments = async () => {
  if (USE_DUMMY_DATA) {
    await delay(400);
    return [...dummyPayments];
  }
  
  // TODO: Check if backend has /api/payments endpoint for admin
  // For now, return empty or use different approach
  try {
    const response = await axiosInstance.get('/api/payments');
    return response.data;
  } catch (error) {
    console.warn('getAllPayments: Backend endpoint might not be available');
    return [];
  }
};

// ============================================
// Process payment flow (helper function combining initiate + update)
// ============================================
export const processPayment = async (userId, policyNumber, amount) => {
  if (USE_DUMMY_DATA) {
    await delay(1500);
    
    // Simulate payment gateway processing
    const isSuccess = Math.random() > 0.3; // 70% success rate
    const finalStatus = isSuccess ? 'SUCCESS' : 'FAILED';
    
    const payment = {
      id: Date.now(),
      userId: userId,
      policyId: null,
      policyNumber: policyNumber,
      status: finalStatus,
      amount: parseFloat(amount),
      transactionReference: `REF${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    dummyPayments.push(payment);
    
    if (!isSuccess) {
      throw new Error('Payment failed. Please try again.');
    }
    
    return payment;
  }
  
  // Real flow: initiate → check status
  const initiatedPayment = await initiatePayment({ userId, policyNumber, amount });
  
  // In real scenario, you'd poll or wait for webhook
  // For now, just return initiated payment
  return initiatedPayment;
};

// ============================================
// Export all functions as default object
// ============================================
const paymentApi = {
  initiatePayment,
  updatePaymentStatus,
  getUserPayments,
  getUserPaymentForPolicy,
  getPaymentById,
  getAllPayments,
  processPayment
};

export default paymentApi;

// Also export individual functions
export {
  paymentApi
};
