import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Receipt,
  AlertCircle,
  Calendar,
  Loader
} from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import worqhatApi from '../services/worqhatApi';

const Dashboard = () => {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalExpenses: 0,
    monthlySpend: 0,
    transactionCount: 0,
    budgetUsage: 0
  });

  const [recentExpenses, setRecentExpenses] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, [currentUser]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all expenses for the current user
      const response = await worqhatApi.getExpenses(currentUser.id);
      
      console.log('Dashboard - Full API Response:', response);
      
      if (response.success && response.data) {
        // Extract expenses from nested structure
        const expensesData = response.data?.data?.['expense (production)'] || 
                            response.data?.expenses || 
                            [];
        const expenses = Array.isArray(expensesData) ? expensesData : [];
        
        console.log('Dashboard - Extracted expenses:', expenses.length, 'records');
        
        // Calculate this month's expenses
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const thisMonthExpenses = expenses.filter(expense => {
          const expenseDate = new Date(expense.date);
          return expenseDate.getMonth() === currentMonth && 
                 expenseDate.getFullYear() === currentYear;
        });
        
        // Calculate stats
        const monthlyTotal = thisMonthExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0);
        
        setStats({
          monthlySpend: monthlyTotal,
          transactionCount: thisMonthExpenses.length,
          budgetUsage: monthlyTotal > 0 ? Math.min(Math.round((monthlyTotal / 20000) * 100), 100) : 0,
          totalExpenses: expenses.length
        });
        
        // Get recent expenses (last 3)
        const sortedExpenses = [...thisMonthExpenses].sort((a, b) => 
          new Date(b.date) - new Date(a.date)
        );
        setRecentExpenses(sortedExpenses.slice(0, 3));
        
        // Calculate category breakdown
        const categoryTotals = {};
        thisMonthExpenses.forEach(expense => {
          const category = expense.category || 'Other';
          categoryTotals[category] = (categoryTotals[category] || 0) + parseFloat(expense.amount || 0);
        });
        
        const total = monthlyTotal || 1; // Avoid division by zero
        const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-gray-500'];
        
        const breakdown = Object.entries(categoryTotals)
          .map(([category, amount], index) => ({
            category,
            amount,
            percentage: Math.round((amount / total) * 100),
            color: colors[index % colors.length]
          }))
          .sort((a, b) => b.amount - a.amount);
        
        setCategoryBreakdown(breakdown);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">₹{stats.monthlySpend.toLocaleString()}</p>
              <p className="text-xs text-green-600 flex items-center mt-1">
                <TrendingDown className="w-3 h-3 mr-1" />
                12% less than last month
              </p>
            </div>
            <div className="p-3 bg-primary-100 rounded-full">
              <Wallet className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Transactions</p>
              <p className="text-2xl font-bold text-gray-900">{stats.transactionCount}</p>
              <p className="text-xs text-gray-500 mt-1">
                This month
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Receipt className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Budget Usage</p>
              <p className="text-2xl font-bold text-gray-900">{stats.budgetUsage}%</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full transition-all"
                  style={{ width: `${stats.budgetUsage}%` }}
                />
              </div>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Alerts</p>
              <p className="text-2xl font-bold text-gray-900">2</p>
              <p className="text-xs text-orange-600 mt-1">
                Budget warnings
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <AlertCircle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Category Breakdown */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending by Category</h3>
          <div className="space-y-4">
            {categoryBreakdown.length > 0 ? (
              categoryBreakdown.map((item) => (
                <div key={item.category}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{item.category}</span>
                    <span className="text-sm text-gray-600">₹{item.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`${item.color} h-2 rounded-full transition-all`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-10 text-right">{item.percentage}%</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Wallet className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-sm">No spending data yet</p>
                <p className="text-xs mt-1">Upload receipts to see your spending breakdown</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h3>
          <div className="space-y-3">
            {recentExpenses.length > 0 ? (
              recentExpenses.map((expense) => (
                <div 
                  key={expense.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary-100 rounded-lg">
                      <Receipt className="w-4 h-4 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{expense.merchant}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>{expense.category}</span>
                        <span>•</span>
                        <span>{format(new Date(expense.date), 'MMM dd')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{expense.amount}</p>
                    <p className="text-xs text-gray-500">{expense.payment_mode}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Receipt className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-sm">No transactions this month</p>
                <button 
                  onClick={() => navigate('/upload')}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium mt-2"
                >
                  Upload your first receipt
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button 
            onClick={() => navigate('/upload')}
            className="btn-primary py-4"
          >
            <Receipt className="w-5 h-5 mx-auto mb-2" />
            Upload Receipt
          </button>
          <button 
            onClick={() => navigate('/expenses')}
            className="btn-secondary py-4"
          >
            <Calendar className="w-5 h-5 mx-auto mb-2" />
            View Reports
          </button>
          <button 
            onClick={() => navigate('/budgets')}
            className="btn-secondary py-4"
          >
            <AlertCircle className="w-5 h-5 mx-auto mb-2" />
            Set Budget
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
