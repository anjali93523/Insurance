import React from 'react';
import { Shield, DollarSign, CheckCircle, Clock, XCircle } from 'lucide-react';

const PolicyCard = ({ policy, onPurchase, onViewDetails, showPurchaseButton = true, isPurchased = false }) => {
  // Status badge colors
  const getStatusBadge = (status) => {
    const statusMap = {
      'ACTIVE': { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      'INACTIVE': { color: 'bg-gray-100 text-gray-800', icon: XCircle },
      'PENDING': { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'EXPIRED': { color: 'bg-red-100 text-red-800', icon: XCircle },
    };
    return statusMap[status?.toUpperCase()] || statusMap['ACTIVE'];
  };

  // Policy type icons and colors
  const getPolicyTypeStyles = (policyType) => {
    const typeMap = {
      'Health Insurance': { color: 'bg-red-500', gradient: 'from-red-500 to-pink-500' },
      'Life Insurance': { color: 'bg-blue-500', gradient: 'from-blue-500 to-indigo-500' },
      'Auto Insurance': { color: 'bg-green-500', gradient: 'from-green-500 to-teal-500' },
      'Home Insurance': { color: 'bg-purple-500', gradient: 'from-purple-500 to-violet-500' },
      'Travel Insurance': { color: 'bg-orange-500', gradient: 'from-orange-500 to-amber-500' },
    };
    return typeMap[policyType] || { color: 'bg-gray-500', gradient: 'from-gray-500 to-slate-500' };
  };

  const statusInfo = getStatusBadge(policy.status);
  const typeStyles = getPolicyTypeStyles(policy.policyType);
  const StatusIcon = statusInfo.icon;

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
      {/* Card Header with Gradient */}
      <div className={`bg-gradient-to-r ${typeStyles.gradient} p-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{policy.policyType}</h3>
              <p className="text-white/80 text-sm">{policy.policyNumber}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${statusInfo.color}`}>
            <StatusIcon className="h-3 w-3" />
            {policy.status}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5">
        {/* Description */}
        {policy.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{policy.description}</p>
        )}

        {/* Coverage and Premium */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
              <Shield className="h-3 w-3" />
              Coverage
            </div>
            <p className="text-lg font-bold text-gray-900">
              {formatCurrency(policy.coverageAmount)}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
              <DollarSign className="h-3 w-3" />
              Premium/Year
            </div>
            <p className="text-lg font-bold text-primary-600">
              {formatCurrency(policy.premiumAmount)}
            </p>
          </div>
        </div>

        {/* Features */}
        {policy.features && policy.features.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-2">Key Features:</p>
            <div className="flex flex-wrap gap-2">
              {policy.features.slice(0, 4).map((feature, index) => (
                <span 
                  key={index}
                  className="bg-primary-50 text-primary-700 text-xs px-2 py-1 rounded-full"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Purchase/Expiry Info */}
        {isPurchased && policy.purchaseDate && (
          <div className="text-xs text-gray-500 mb-4 flex justify-between">
            <span>Purchased: {new Date(policy.purchaseDate).toLocaleDateString()}</span>
            {policy.expiryDate && (
              <span>Expires: {new Date(policy.expiryDate).toLocaleDateString()}</span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(policy)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              View Details
            </button>
          )}
          {showPurchaseButton && !isPurchased && onPurchase && (
            <button
              onClick={() => onPurchase(policy)}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg transition-all duration-200 text-sm font-semibold transform hover:scale-105"
            >
              Purchase Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PolicyCard;
