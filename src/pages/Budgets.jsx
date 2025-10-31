import React, { useState } from 'react';
import { Plus, Edit2, Trash2, AlertTriangle, TrendingUp } from 'lucide-react';

const Budgets = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBudget, setNewBudget] = useState({
    category: 'Food',
    limit: '',
    threshold: '80'
  });

  const budgets = [
    {
      id: 1,
      category: 'Food',
      limit: 7000,
      spent: 6300,
      threshold: 80,
      period: '2025-10'
    },
    {
      id: 2,
      category: 'Travel',
      limit: 5000,
      spent: 2450,
      threshold: 80,
      period: '2025-10'
    },
    {
      id: 3,
      category: 'Groceries',
      limit: 8000,
      spent: 5200,
      threshold: 80,
      period: '2025-10'
    },
    {
      id: 4,
      category: 'Utilities',
      limit: 3000,
      spent: 1250,
      threshold: 80,
      period: '2025-10'
    }
  ];

  const categories = ['Food', 'Travel', 'Groceries', 'Utilities', 'Rent', 'Other'];

  const getUsagePercentage = (spent, limit) => {
    return Math.round((spent / limit) * 100);
  };

  const getStatusColor = (percentage, threshold) => {
    if (percentage >= 100) return 'text-red-600';
    if (percentage >= threshold) return 'text-orange-600';
    return 'text-green-600';
  };

  const getProgressColor = (percentage, threshold) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= threshold) return 'bg-orange-500';
    return 'bg-green-500';
  };

  const handleAddBudget = () => {
    // Here you would call the API to add the budget
    console.log('Adding budget:', newBudget);
    setShowAddModal(false);
    setNewBudget({ category: 'Food', limit: '', threshold: '80' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Budget Management</h2>
          <p className="text-gray-600 mt-1">Set spending limits and track your budget usage</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary"
        >
          <Plus className="w-5 h-5 inline mr-2" />
          Add Budget
        </button>
      </div>

      {/* Budget Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {budgets.map((budget) => {
          const percentage = getUsagePercentage(budget.spent, budget.limit);
          const isOverBudget = percentage >= 100;
          const isNearLimit = percentage >= budget.threshold;

          return (
            <div key={budget.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{budget.category}</h3>
                  <p className="text-sm text-gray-500">October 2025</p>
                </div>
                <div className="flex space-x-2">
                  <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Amount Display */}
              <div className="mb-4">
                <div className="flex items-baseline justify-between mb-2">
                  <span className={`text-2xl font-bold ${getStatusColor(percentage, budget.threshold)}`}>
                    ₹{budget.spent.toLocaleString()}
                  </span>
                  <span className="text-gray-600">of ₹{budget.limit.toLocaleString()}</span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${getProgressColor(percentage, budget.threshold)}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>

                {/* Percentage */}
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-sm font-medium ${getStatusColor(percentage, budget.threshold)}`}>
                    {percentage}% used
                  </span>
                  <span className="text-xs text-gray-500">
                    Alert at {budget.threshold}%
                  </span>
                </div>
              </div>

              {/* Warning Messages */}
              {isOverBudget && (
                <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0" />
                  <p className="text-sm text-red-800">
                    Over budget by ₹{(budget.spent - budget.limit).toLocaleString()}
                  </p>
                </div>
              )}

              {isNearLimit && !isOverBudget && (
                <div className="flex items-center p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-orange-600 mr-2 flex-shrink-0" />
                  <p className="text-sm text-orange-800">
                    Approaching limit - ₹{(budget.limit - budget.spent).toLocaleString()} remaining
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Budget Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Budget</h3>

            <div className="space-y-4">
              <div>
                <label className="label">Category</label>
                <select
                  value={newBudget.category}
                  onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                  className="input-field"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Monthly Limit (₹)</label>
                <input
                  type="number"
                  value={newBudget.limit}
                  onChange={(e) => setNewBudget({ ...newBudget, limit: e.target.value })}
                  placeholder="5000"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Alert Threshold (%)</label>
                <input
                  type="number"
                  value={newBudget.threshold}
                  onChange={(e) => setNewBudget({ ...newBudget, threshold: e.target.value })}
                  placeholder="80"
                  min="0"
                  max="100"
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-1">
                  You'll be notified when spending reaches this percentage
                </p>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleAddBudget}
                disabled={!newBudget.limit}
                className="btn-primary flex-1"
              >
                Add Budget
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="card bg-blue-50 border border-blue-200">
        <h4 className="font-semibold text-blue-900 mb-2">Budget Alerts</h4>
        <p className="text-sm text-blue-800 mb-3">
          You'll receive notifications when your spending reaches the alert threshold for any category.
          Our nightly job checks your budget usage and sends alerts via email.
        </p>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Alerts sent at 80%, 90%, and 100% by default</li>
          <li>• Notifications run daily at 9 PM</li>
          <li>• Only one alert per threshold per month</li>
        </ul>
      </div>
    </div>
  );
};

export default Budgets;
