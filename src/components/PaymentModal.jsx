import { useState } from 'react';
import { CreditCard, Loader2, CheckCircle, XCircle, Shield } from 'lucide-react';
import { Modal } from './Modal.jsx';

export function PaymentModal({ isOpen, onClose, policy, onPaymentComplete, onPaymentInitiated }) {
  const [status, setStatus] = useState('idle'); // idle, processing, success, failed
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('processing');

    if (onPaymentInitiated) {
      await onPaymentInitiated();
    }

    // Simulate payment processing (2 seconds delay)
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Random success/failure (70% success rate)
    const success = Math.random() > 0.3;
    setStatus(success ? 'success' : 'failed');

    // Wait a bit then complete
    setTimeout(() => {
      onPaymentComplete(success);
      // Reset for next use
      setStatus('idle');
      setCardNumber('');
      setExpiry('');
      setCvv('');
    }, 1500);
  };

  const handleClose = () => {
    if (status !== 'processing') {
      setStatus('idle');
      setCardNumber('');
      setExpiry('');
      setCvv('');
      onClose();
    }
  };

  const formatCardNumber = (value) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{4})/g, '$1 ').trim().slice(0, 19);
  };

  const formatExpiry = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length >= 2) {
      return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}`;
    }
    return numbers;
  };

  if (!policy) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Complete Payment" size="md">
      {status === 'processing' ? (
        <div className="py-12 text-center">
          <Loader2 className="h-16 w-16 text-indigo-600 animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Payment...</h3>
          <p className="text-gray-500">Please wait while we process your payment.</p>
        </div>
      ) : status === 'success' ? (
        <div className="py-12 text-center">
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Payment Successful!</h3>
          <p className="text-gray-500">Your policy has been purchased successfully.</p>
        </div>
      ) : status === 'failed' ? (
        <div className="py-12 text-center">
          <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Payment Failed</h3>
          <p className="text-gray-500">Unable to process your payment. Please try again.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Policy summary */}
          <div className="bg-indigo-50 rounded-lg p-4 flex items-center gap-4">
            <div className="h-12 w-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Shield className="h-6 w-6 text-indigo-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">{policy.name}</h4>
              <p className="text-sm text-gray-500">{policy.type}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-indigo-600">₹{policy.premiumAmount ?? policy.premium}</p>
              <p className="text-xs text-gray-500">per month</p>
            </div>
          </div>

          {/* Card details */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Card Number
              </label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  placeholder="1234 5678 9012 3456"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CVV
                </label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  placeholder="123"
                  maxLength={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* Demo notice */}
          <p className="text-xs text-gray-500 text-center bg-yellow-50 p-2 rounded-lg">
            ⚠️ Demo Mode: Payment will randomly succeed or fail (70% success rate)
          </p>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Pay ₹{policy.premiumAmount ?? policy.premium}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default PaymentModal;
