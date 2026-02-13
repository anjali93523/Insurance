import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Shield } from 'lucide-react';
import Modal from '../../components/Modal';
import { 
  getAllPolicies, 
  createPolicy, 
  updatePolicy, 
  deletePolicy 
} from '../../api/policyApi';
import { useNotification } from '../../context/NotificationContext';

const AdminPolicies = () => {
  const { addNotification } = useNotification();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    policyNumber: '',
    policyType: 'Health',
    name: '',
    description: '',
    coverageAmount: '',
    premiumAmount: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      const data = await getAllPolicies();
      setPolicies(data);
    } catch (error) {
      console.error('Error loading policies:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      policyNumber: '',
      policyType: 'Health',
      name: '',
      description: '',
      coverageAmount: '',
      premiumAmount: '',
      status: 'ACTIVE'
    });
    setEditingPolicy(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (policy) => {
    setEditingPolicy(policy);
    setFormData({
      policyNumber: policy.policyNumber || '',
      policyType: policy.policyType || 'Health',
      name: policy.name || '',
      description: policy.description || '',
      coverageAmount: policy.coverageAmount?.toString() || '',
      premiumAmount: policy.premiumAmount?.toString() || '',
      status: policy.status || 'ACTIVE'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.policyType || !formData.coverageAmount || !formData.premiumAmount) {
      alert('Please fill all required fields');
      return;
    }

    try {
      setSaving(true);
      
      const policyData = {
        ...formData,
        coverageAmount: parseFloat(formData.coverageAmount),
        premiumAmount: parseFloat(formData.premiumAmount),
        userId: null // Template policy
      };

      if (editingPolicy) {
        const updated = await updatePolicy(editingPolicy.id, policyData);
        setPolicies(policies.map(p => p.id === editingPolicy.id ? updated : p));
        addNotification({
          title: 'Policy Updated',
          message: `Policy ${updated.policyNumber} has been updated.`,
          type: 'SUCCESS'
        });
      } else {
        const created = await createPolicy(policyData);
        setPolicies([created, ...policies]);
        addNotification({
          title: 'Policy Created',
          message: `Policy ${created.policyNumber} has been created.`,
          type: 'SUCCESS'
        });
      }

      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving policy:', error);
      alert('Failed to save policy');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (policy) => {
    if (!confirm(`Are you sure you want to delete policy ${policy.policyNumber}?`)) {
      return;
    }

    try {
      await deletePolicy(policy.id);
      setPolicies(policies.filter(p => p.id !== policy.id));
      addNotification({
        title: 'Policy Deleted',
        message: `Policy ${policy.policyNumber} has been deleted.`,
        type: 'WARNING'
      });
    } catch (error) {
      console.error('Error deleting policy:', error);
      alert('Failed to delete policy');
    }
  };

  const filteredPolicies = policies.filter(policy =>
    policy.policyNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    policy.policyType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    policy.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const policyTypes = ['Health', 'Life', 'Vehicle', 'Home', 'Travel'];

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Policy Management</h1>
          <p className="text-gray-600">Create and manage insurance policies</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Policy
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search policies..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Policies Table */}
      {filteredPolicies.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
          <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Policies Found</h3>
          <p className="text-gray-600">
            {searchTerm ? 'Try adjusting your search.' : 'Create your first policy to get started.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Policy #</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Coverage</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Premium</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredPolicies.map((policy) => (
                  <tr key={policy.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">
                      {policy.policyNumber}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{policy.policyType}</td>
                    <td className="py-3 px-4 text-gray-600">{policy.name || '-'}</td>
                    <td className="py-3 px-4 text-gray-900 font-medium">
                      ₹${policy.coverageAmount?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-gray-900">
                      ₹${policy.premiumAmount?.toLocaleString()}/mo
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        policy.status === 'ACTIVE' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {policy.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(policy)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(policy)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        title={editingPolicy ? 'Edit Policy' : 'Create Policy'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Policy Type *
              </label>
              <select
                value={formData.policyType}
                onChange={(e) => setFormData({ ...formData, policyType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                {policyTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Policy Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Basic Health Cover"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={2}
              placeholder="Policy description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Coverage Amount (₹) *
              </label>
              <input
                type="number"
                value={formData.coverageAmount}
                onChange={(e) => setFormData({ ...formData, coverageAmount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="100000"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monthly Premium (₹) *
              </label>
              <input
                type="number"
                value={formData.premiumAmount}
                onChange={(e) => setFormData({ ...formData, premiumAmount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="500"
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
            >
              {saving ? 'Saving...' : (editingPolicy ? 'Update Policy' : 'Create Policy')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminPolicies;
