import React, { useState, useEffect } from 'react';
import { Shield, Loader2, FileText, Calendar, AlertCircle } from 'lucide-react';
import PolicyCard from '../components/PolicyCard';
import Modal from '../components/Modal';
import { getPoliciesByUserId } from '../api/policyApi';
import { useAuth } from '../context/AuthContext';

const MyPolicies = () => {
  const { user } = useAuth();
  
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filter, setFilter] = useState('all');

  // Fetch user's policies on mount
  useEffect(() => {
    if (user) {
      fetchUserPolicies();
    }
  }, [user]);

  const fetchUserPolicies = async () => {
    try {
      setLoading(true);
      setError(null);
      const userId = user.id || user.username;
      const data = await getPoliciesByUserId(userId);
      setPolicies(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch your policies');
      console.error('Error fetching user policies:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle view details
  const handleViewDetails = (policy) => {
    setSelectedPolicy(policy);
    setShowDetailsModal(true);
  };

  // Filter policies by status
  const filteredPolicies = policies.filter(policy => {
    if (filter === 'all') return true;
    return policy.status?.toUpperCase() === filter.toUpperCase();
  });

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate summary stats
  const stats = {
    total: policies.length,
    active: policies.filter(p => p.status?.toUpperCase() === 'ACTIVE').length,
    totalCoverage: policies.reduce((sum, p) => sum + (p.coverageAmount || 0), 0),
    totalPremium: policies.reduce((sum, p) => sum + (p.premiumAmount || 0), 0)
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your policies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="bg-red-100 text-red-600 p-4 rounded-lg mb-4">
            <AlertCircle className="h-8 w-8 mx-auto mb-2" />
            <p>{error}</p>
          </div>
          <button 
            onClick={fetchUserPolicies}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl p-6 text-black">
        <div className="flex items-center gap-3 mb-2">
          <FileText className="h-8 w-8" />
          <h1 className="text-2xl font-bold">My Policies</h1>
        </div>
        <p className="text-primary-100 text-gray-600">
          View and manage all your purchased insurance policies
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Policies</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-3 rounded-lg">
              <Shield className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Policies</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Shield className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Coverage</p>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(stats.totalCoverage)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-3 rounded-lg">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Annual Premium</p>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(stats.totalPremium)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-md p-2 inline-flex gap-2">
        {['all', 'ACTIVE', 'PENDING', 'EXPIRED'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === status
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {status === 'all' ? 'All' : status}
          </button>
        ))}
      </div>

      {/* Policies Grid */}
      {filteredPolicies.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {policies.length === 0 ? 'No Policies Yet' : 'No Matching Policies'}
          </h3>
          <p className="text-gray-500 mb-4">
            {policies.length === 0 
              ? "You haven't purchased any policies yet."
              : 'No policies match the selected filter.'}
          </p>
          {policies.length === 0 && (
            <a 
              href="/policies"
              className="inline-block px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Browse Policies
            </a>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPolicies.map(policy => (
            <PolicyCard
              key={policy.id}
              policy={policy}
              onViewDetails={handleViewDetails}
              showPurchaseButton={false}
              isPurchased={true}
            />
          ))}
        </div>
      )}

      {/* Policy Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedPolicy(null);
        }}
        title="Policy Details"
      >
        {selectedPolicy && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-lg p-4 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold">{selectedPolicy.policyType}</h3>
                  <p className="text-primary-100">{selectedPolicy.policyNumber}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  selectedPolicy.status === 'ACTIVE' 
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {selectedPolicy.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500">Coverage Amount</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(selectedPolicy.coverageAmount)}
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500">Annual Premium</p>
                <p className="text-xl font-bold text-primary-600">
                  {formatCurrency(selectedPolicy.premiumAmount)}
                </p>
              </div>
            </div>

            {selectedPolicy.purchaseDate && (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500">Purchase Date</p>
                  <p className="text-lg font-medium text-gray-900">
                    {new Date(selectedPolicy.purchaseDate).toLocaleDateString()}
                  </p>
                </div>
                {selectedPolicy.expiryDate && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-500">Expiry Date</p>
                    <p className="text-lg font-medium text-gray-900">
                      {new Date(selectedPolicy.expiryDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            )}

            {selectedPolicy.description && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                <p className="text-gray-600">{selectedPolicy.description}</p>
              </div>
            )}

            {selectedPolicy.features && selectedPolicy.features.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Covered Features</h4>
                <ul className="space-y-2">
                  {selectedPolicy.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-gray-600">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex gap-3 pt-4 border-t">
              <a
                href="/claims"
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-center"
              >
                File a Claim
              </a>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedPolicy(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyPolicies;
