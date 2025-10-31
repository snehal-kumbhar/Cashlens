import React, { useState } from 'react';
import { Search, Filter, Download, Calendar, Receipt } from 'lucide-react';
import { format } from 'date-fns';

const Expenses = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateRange, setDateRange] = useState('month');

  const categories = ['All', 'Food', 'Travel', 'Groceries', 'Utilities', 'Rent', 'Other'];
  
  const expenses = [
    {
      id: 1,
      date: '2025-10-28',
      merchant: 'Cafe Latte',
      category: 'Food',
      amount: 350,
      payment_mode: 'UPI',
      receipt_url: '#'
    },
    {
      id: 2,
      date: '2025-10-27',
      merchant: 'Uber',
      category: 'Travel',
      amount: 245,
      payment_mode: 'Credit',
      receipt_url: '#'
    },
    {
      id: 3,
      date: '2025-10-26',
      merchant: 'BigBasket',
      category: 'Groceries',
      amount: 1850,
      payment_mode: 'UPI',
      receipt_url: '#'
    },
    {
      id: 4,
      date: '2025-10-25',
      merchant: 'Electricity Bill',
      category: 'Utilities',
      amount: 1250,
      payment_mode: 'NetBanking',
      receipt_url: '#'
    },
    {
      id: 5,
      date: '2025-10-24',
      merchant: 'Starbucks',
      category: 'Food',
      amount: 520,
      payment_mode: 'Credit',
      receipt_url: '#'
    },
    {
      id: 6,
      date: '2025-10-23',
      merchant: 'Swiggy',
      category: 'Food',
      amount: 380,
      payment_mode: 'UPI',
      receipt_url: '#'
    }
  ];

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.merchant.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || expense.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalAmount = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const getCategoryColor = (category) => {
    const colors = {
      Food: 'bg-blue-100 text-blue-700',
      Travel: 'bg-green-100 text-green-700',
      Groceries: 'bg-purple-100 text-purple-700',
      Utilities: 'bg-yellow-100 text-yellow-700',
      Rent: 'bg-red-100 text-red-700',
      Other: 'bg-gray-100 text-gray-700'
    };
    return colors[category] || colors.Other;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Expenses</h2>
          <p className="text-gray-600 mt-1">Track and manage all your expenses</p>
        </div>
        <button className="btn-secondary">
          <Download className="w-5 h-5 inline mr-2" />
          Export
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search merchant..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field pl-10 appearance-none"
            >
              {categories.map(cat => (
                <option key={cat} value={cat.toLowerCase()}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Date Range */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="input-field pl-10 appearance-none"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>

        {/* Summary */}
        <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing <span className="font-semibold">{filteredExpenses.length}</span> transactions
          </p>
          <p className="text-lg font-bold text-gray-900">
            Total: ₹{totalAmount.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Merchant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Receipt
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredExpenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {format(new Date(expense.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{expense.merchant}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(expense.category)}`}>
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {expense.payment_mode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right">
                    ₹{expense.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button className="text-primary-600 hover:text-primary-800">
                      <Receipt className="w-5 h-5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredExpenses.length === 0 && (
          <div className="text-center py-12">
            <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No expenses found</p>
            <p className="text-sm text-gray-500 mt-1">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Expenses;
