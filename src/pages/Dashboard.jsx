import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, FileText, CreditCard, Bell, ArrowRight, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { getPoliciesByUserId } from '../api/policyApi';
import { getClaimsByUserId } from '../api/claimApi';

const Dashboard = () => {
  const { user } = useAuth();
  const { notifications } = useNotification();
  const [stats, setStats] = useState({
    totalPolicies: 0,
    activePolicies: 0,
    totalClaims: 0,
    pendingClaims: 0,
    totalCoverage: 0
  });
  const [recentPolicies, setRecentPolicies] = useState([]);
  const [recentClaims, setRecentClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const userId = user?.id || user?.username || 'user';
      
      const [policies, claims] = await Promise.all([
        getPoliciesByUserId(userId),
        getClaimsByUserId(userId)
      ]);

      const activePolicies = policies.filter(p => p.status === 'ACTIVE');
      const pendingClaims = claims.filter(c => c.status === 'PENDING');
      const totalCoverage = activePolicies.reduce((sum, p) => sum + (p.coverageAmount || 0), 0);

      setStats({
        totalPolicies: policies.length,
        activePolicies: activePolicies.length,
        totalClaims: claims.length,
        pendingClaims: pendingClaims.length,
        totalCoverage
      });

      setRecentPolicies(policies.slice(0, 3));
      setRecentClaims(claims.slice(0, 3));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const unreadNotifications = notifications.filter(n => !n.isRead).length;

  const statCards = [
    {
      title: 'Active Policies',
      value: stats.activePolicies,
      icon: Shield,
      color: 'bg-blue-500',
      link: '/my-policies'
    },
    {
      title: 'Total Coverage',
      value: `₹${stats.totalCoverage.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-green-500',
      link: '/my-policies'
    },
    {
      title: 'Pending Claims',
      value: stats.pendingClaims,
      icon: FileText,
      color: 'bg-yellow-500',
      link: '/claims'
    },
    {
      title: 'Notifications',
      value: unreadNotifications,
      icon: Bell,
      color: 'bg-purple-500',
      link: '/notifications'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.username || 'User'}!
        </h1>
        <p className="text-blue-100">
          Here's an overview of your insurance portfolio.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <Link
            key={index}
            to={card.link}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Policies */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">My Policies</h2>
            <Link
              to="/my-policies"
              className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {recentPolicies.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No policies yet</p>
              <Link
                to="/policies"
                className="text-blue-600 hover:text-blue-700 text-sm mt-2 inline-block"
              >
                Browse Policies
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentPolicies.map((policy) => (
                <div
                  key={policy.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{policy.policyType}</p>
                    <p className="text-sm text-gray-500">{policy.policyNumber}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    policy.status === 'ACTIVE' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {policy.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Claims */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Claims</h2>
            <Link
              to="/claims"
              className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {recentClaims.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No claims submitted</p>
              <Link
                to="/claims"
                className="text-blue-600 hover:text-blue-700 text-sm mt-2 inline-block"
              >
                Submit a Claim
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{claim.claimNumber}</p>
                    <p className="text-sm text-gray-500">
                                              ₹${claim.claimAmount?.toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    claim.status === 'APPROVED' 
                      ? 'bg-green-100 text-green-800'
                      : claim.status === 'REJECTED'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {claim.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Browse Policies CTA */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold mb-1">Looking for more coverage?</h2>
            <p className="text-green-100">
              Explore our range of insurance policies tailored for your needs.
            </p>
          </div>
          <Link
            to="/policies"
            className="inline-flex items-center gap-2 bg-white text-green-600 px-6 py-3 rounded-lg font-medium hover:bg-green-50 transition-colors"
          >
            Browse Policies
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
