import React, { useState, useEffect } from 'react';
import { Plus, FileText, CreditCard, Filter, Eye, Edit, DollarSign, User, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { OrganizationExpense, CreditCard as CreditCardType, ExpenseAnalytics } from '../../types';
import { CreateExpenseForm } from './CreateExpenseForm';

interface ExpenseManagementProps {
  onClose?: () => void;
}

export const OrganizationExpenseManagement: React.FC<ExpenseManagementProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'expenses' | 'analytics' | 'cards'>('expenses');
  const [expenses, setExpenses] = useState<OrganizationExpense[]>([]);
  const [creditCards, setCreditCards] = useState<CreditCardType[]>([]);
  const [analytics, setAnalytics] = useState<ExpenseAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    startDate: '',
    endDate: '',
    userId: ''
  });

  // Fetch expenses
  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await fetch(`/api/organization-expenses?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setExpenses(data.expenses || []);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch credit cards
  const fetchCreditCards = async () => {
    try {
      const response = await fetch('/api/credit-cards', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCreditCards(data.creditCards || []);
      }
    } catch (error) {
      console.error('Error fetching credit cards:', error);
    }
  };

  // Fetch analytics
  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/organization-expenses/analytics', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  useEffect(() => {
    fetchExpenses();
    fetchCreditCards();
    if (activeTab === 'analytics') {
      fetchAnalytics();
    }
  }, [activeTab, filters]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'submitted': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'paid': return <DollarSign className="w-4 h-4 text-blue-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'submitted': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleApproval = async (expenseId: string, status: 'approved' | 'rejected', comment?: string) => {
    try {
      const response = await fetch(`/api/organization-expenses/${expenseId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status, comment })
      });

      if (response.ok) {
        fetchExpenses(); // Refresh the list
      }
    } catch (error) {
      console.error('Error updating expense status:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Organization Expense Management</h2>
          <p className="text-gray-600">Manage travel, allowances, and other business expenses</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCreateForm(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Expense
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Close
            </button>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'expenses', label: 'Expenses', icon: FileText },
            { id: 'analytics', label: 'Analytics', icon: DollarSign },
            { id: 'cards', label: 'Credit Cards', icon: CreditCard }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Expenses Tab */}
      {activeTab === 'expenses' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filters:</span>
              </div>
              
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="paid">Paid</option>
              </select>

              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="">All Categories</option>
                <option value="travel">Travel</option>
                <option value="allowance">Allowance</option>
                <option value="food">Food</option>
                <option value="hotel">Hotel</option>
                <option value="other">Other</option>
              </select>

              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                placeholder="Start Date"
              />

              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                placeholder="End Date"
              />

              <button
                onClick={() => setFilters({ status: '', category: '', startDate: '', endDate: '', userId: '' })}
                className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Expense List */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {loading ? (
                <li className="px-6 py-4 text-center text-gray-500">Loading expenses...</li>
              ) : expenses.length === 0 ? (
                <li className="px-6 py-4 text-center text-gray-500">No expenses found</li>
              ) : (
                expenses.map((expense) => (
                  <li key={expense._id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {expense.title}
                            </p>
                            <div className="flex items-center gap-4 mt-1">
                              <span className="text-sm text-gray-500">
                                {expense.organizationCategory}
                              </span>
                              <span className="text-sm text-gray-500">
                                {new Date(expense.expenseDate).toLocaleDateString()}
                              </span>
                              <span className="text-sm text-gray-500 flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {expense.user?.username}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-lg font-semibold text-gray-900">
                              {expense.currency.symbol}{expense.amount.toFixed(2)}
                            </span>
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(expense.status)}`}>
                              {getStatusIcon(expense.status)}
                              {expense.status}
                            </span>
                          </div>
                        </div>
                        
                        {expense.description && (
                          <p className="mt-2 text-sm text-gray-600">{expense.description}</p>
                        )}
                        
                        {expense.documents && expense.documents.length > 0 && (
                          <div className="mt-2 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-400" />
                            <span className="text-xs text-gray-500">
                              {expense.documents.length} document(s) attached
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        {expense.status === 'submitted' && (
                          <>
                            <button
                              onClick={() => handleApproval(expense._id, 'approved')}
                              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleApproval(expense._id, 'rejected')}
                              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700"
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Reject
                            </button>
                          </>
                        )}
                        
                        <button className="text-gray-400 hover:text-gray-600">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-gray-400 hover:text-gray-600">
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {analytics ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-blue-50 p-6 rounded-lg">
                  <div className="flex items-center">
                    <DollarSign className="w-8 h-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-blue-600">Total Amount</p>
                      <p className="text-2xl font-bold text-blue-900">
                        ${analytics.summary.totalAmount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-green-50 p-6 rounded-lg">
                  <div className="flex items-center">
                    <FileText className="w-8 h-8 text-green-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-green-600">Total Expenses</p>
                      <p className="text-2xl font-bold text-green-900">
                        {analytics.summary.totalCount}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Category Breakdown */}
              {analytics.byCategory.length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Expenses by Category</h3>
                  <div className="space-y-3">
                    {analytics.byCategory.map((item) => (
                      <div key={item._id} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {item._id || 'Uncategorized'}
                        </span>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-500">{item.count} expenses</span>
                          <span className="text-sm font-medium text-gray-900">
                            ${item.total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Breakdown */}
              {analytics.byStatus.length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Expenses by Status</h3>
                  <div className="space-y-3">
                    {analytics.byStatus.map((item) => (
                      <div key={item._id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(item._id)}
                          <span className="text-sm font-medium text-gray-700 capitalize">
                            {item._id}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-500">{item.count} expenses</span>
                          <span className="text-sm font-medium text-gray-900">
                            ${item.total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Loading analytics...</p>
            </div>
          )}
        </div>
      )}

      {/* Credit Cards Tab */}
      {activeTab === 'cards' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Credit Cards</h3>
            <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Card
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {creditCards.map((card) => (
              <div key={card._id} className="bg-white p-6 rounded-lg shadow border">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-6 h-6 text-gray-600" />
                    <span className="font-medium text-gray-900">
                      {card.cardNickname || `${card.bankName} Card`}
                    </span>
                  </div>
                  {card.isDefault && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Default
                    </span>
                  )}
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    **** **** **** {card.lastFourDigits}
                  </p>
                  <p className="text-sm text-gray-600">
                    {card.cardType.toUpperCase()} • Expires {card.expiryMonth.toString().padStart(2, '0')}/{card.expiryYear.toString().slice(-2)}
                  </p>
                  <p className="text-sm text-gray-600">
                    {card.cardholderName}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {card.ownerType} Card
                  </p>
                </div>
              </div>
            ))}
          </div>

          {creditCards.length === 0 && (
            <div className="text-center py-12">
              <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No credit cards found</p>
              <p className="text-sm text-gray-400 mt-2">Add a credit card to start tracking expenses</p>
            </div>
          )}
        </div>
      )}

      {/* Create Expense Form Modal */}
      {showCreateForm && (
        <CreateExpenseForm
          onClose={() => setShowCreateForm(false)}
          onSubmit={(newExpense) => {
            setExpenses(prev => [newExpense, ...prev]);
            setShowCreateForm(false);
          }}
        />
      )}
    </div>
  );
};
