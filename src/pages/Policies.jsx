import React, { useState, useEffect } from 'react';
import { Search, Filter, Shield } from 'lucide-react';
import PolicyCard from '../components/PolicyCard';
import PaymentModal from '../components/PaymentModal';
import { getAvailablePolicies, purchasePolicy } from '../api/policyApi';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { initiatePayment, updatePaymentStatus } from '../api/paymentApi';

const Policies = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [currentPaymentId, setCurrentPaymentId] = useState(null);

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      const data = await getAvailablePolicies();
      setPolicies(data);
    } catch (error) {
      console.error('Error loading policies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyClick = (policy) => {
    setSelectedPolicy(policy);
    setCurrentPaymentId(null);
    setShowPaymentModal(true);
  };

  const handlePaymentInitiated = async () => {
    if (!selectedPolicy || !user) return;

    try {
      const userId = user.id || user.username || 1;
      const payment = await initiatePayment({
        userId: parseInt(userId),
        policyNumber: selectedPolicy.policyNumber,
        amount: selectedPolicy.premiumAmount
      });
      setCurrentPaymentId(payment.id);
    } catch (error) {
      console.error('Error initiating payment:', error);
    }
  };

  const handlePaymentComplete = async (paymentStatus) => {
    if (!selectedPolicy || !user) return;

    try {
      const userId = user.id || user.username || 1;
      const paymentResult = paymentStatus ? 'SUCCESS' : 'FAILED';

      if (currentPaymentId) {
        await updatePaymentStatus(currentPaymentId, paymentResult);
      }

      await purchasePolicy(selectedPolicy.id, userId, paymentResult);

      if (paymentResult === 'SUCCESS') {
        addNotification({
          title: 'Policy Purchased!',
          message: `You have successfully purchased ${selectedPolicy.name || selectedPolicy.policyType} policy.`,
          type: 'SUCCESS'
        });
      } else {
        addNotification({
          title: 'Payment Failed',
          message: 'Your payment could not be processed. Please try again.',
          type: 'ERROR'
        });
      }
    } catch (error) {
      console.error('Error purchasing policy:', error);
    }

    setShowPaymentModal(false);
    setSelectedPolicy(null);
    setCurrentPaymentId(null);
  };

  const policyTypes = ['All', 'Health', 'Life', 'Vehicle', 'Home', 'Travel'];

  const filteredPolicies = policies.filter((policy) => {
    const matchesSearch = 
      policy.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      policy.policyType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      policy.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'All' || policy.policyType === typeFilter;
    
    return matchesSearch && matchesType;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Browse Policies</h1>
        <p className="text-gray-600">Find the perfect insurance coverage for your needs</p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search policies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {policyTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Policies Grid */}
      {filteredPolicies.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Policies Found</h3>
          <p className="text-gray-600">
            {searchTerm || typeFilter !== 'All'
              ? 'Try adjusting your search or filter criteria.'
              : 'No policies are currently available.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPolicies.map((policy) => (
            <PolicyCard
              key={policy.id}
              policy={policy}
              onPurchase={() => handleBuyClick(policy)}
            />
          ))}
        </div>
      )}

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedPolicy(null);
        }}
        policy={selectedPolicy}
        onPaymentInitiated={handlePaymentInitiated}
        onPaymentComplete={handlePaymentComplete}
      />
    </div>
  );
};

export default Policies;
