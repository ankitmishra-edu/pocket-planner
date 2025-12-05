import { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { ArrowLeft, DollarSign, Calendar, TrendingDown, PieChart, Tag, Clock } from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import { Planner } from '../../types';

interface PlannerDetailViewProps {
  planner: Planner;
  onClose: () => void;
}

export default function PlannerDetailView({ planner, onClose }: PlannerDetailViewProps) {
  const { expenses, fetchExpenses } = useAppContext();
  const [plannerExpenses, setPlannerExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadExpenses = async () => {
      setLoading(true);
      await fetchExpenses();
      
      // Filter expenses for this planner
      const filtered = expenses.filter(expense => expense.plannerId === planner.id);
      setPlannerExpenses(filtered);
      setLoading(false);
    };

    loadExpenses();
  }, [planner.id, fetchExpenses]);

  // Helper function to safely format dates
  const safeFormatDate = (date: any, formatString: string): string => {
    if (!date) return '';
    
    let dateObj = date;
    if (typeof date === 'string') {
      dateObj = parseISO(date);
    } else if (!(date instanceof Date)) {
      dateObj = new Date(date);
    }
    
    if (!isValid(dateObj)) {
      return '';
    }
    
    return format(dateObj, formatString);
  };

  // Calculate statistics
  const totalExpenses = plannerExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const expenseCount = plannerExpenses.length;
  const avgExpense = expenseCount > 0 ? totalExpenses / expenseCount : 0;
  
  // Calculate remaining budget
  const remainingBudget = planner.amount - totalExpenses;
  const budgetUsedPercentage = planner.amount > 0 ? (totalExpenses / planner.amount) * 100 : 0;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-xl">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-center mt-4 text-gray-600">Loading planner details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-full py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl mb-6 p-6">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={onClose}
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Planners</span>
              </button>
              <span className="text-sm text-gray-500">
                {safeFormatDate(planner.startDate, 'MMM dd, yyyy')} - 
                {planner.endDate ? safeFormatDate(planner.endDate, 'MMM dd, yyyy') : 'Ongoing'}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{planner.name}</h1>
                {planner.description && (
                  <p className="text-gray-600 mb-4">{planner.description}</p>
                )}
                <div className="flex items-center space-x-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    <Clock className="h-4 w-4 mr-1" />
                    {planner.frequency}
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                    {planner.currency.code}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {/* Budget Overview */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Budget Status</span>
                    <span className={`text-sm font-semibold ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {budgetUsedPercentage.toFixed(1)}% used
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        budgetUsedPercentage <= 75 ? 'bg-green-500' : 
                        budgetUsedPercentage <= 90 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(budgetUsedPercentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Spent: {planner.currency.symbol}{totalExpenses.toLocaleString()}
                    </span>
                    <span className={remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {remainingBudget >= 0 ? 'Remaining' : 'Over budget'}: {planner.currency.symbol}{Math.abs(remainingBudget).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Budget</p>
                  <p className="text-xl font-bold text-gray-900">
                    {planner.currency.symbol}{planner.amount.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <TrendingDown className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Spent</p>
                  <p className="text-xl font-bold text-gray-900">
                    {planner.currency.symbol}{totalExpenses.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Tag className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Transactions</p>
                  <p className="text-xl font-bold text-gray-900">{expenseCount}</p>
                </div>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <PieChart className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Avg. Expense</p>
                  <p className="text-xl font-bold text-gray-900">
                    {planner.currency.symbol}{avgExpense.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Expenses List */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Expenses</h2>
              <span className="text-sm text-gray-500">{expenseCount} transactions</span>
            </div>

            {plannerExpenses.length === 0 ? (
              <div className="text-center py-12">
                <TrendingDown className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No expenses yet</h3>
                <p className="text-gray-600">Start adding expenses to track your spending</p>
              </div>
            ) : (
              <div className="space-y-3">
                {plannerExpenses
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          <div>
                            <h4 className="font-medium text-gray-900">{expense.description}</h4>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                              <span className="flex items-center">
                                <Calendar className="h-4 w-4 mr-1" />
                                {safeFormatDate(expense.date, 'MMM dd, yyyy')}
                              </span>
                              <span className="flex items-center">
                                <Tag className="h-4 w-4 mr-1" />
                                {expense.category || 'Uncategorized'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-semibold text-red-600">
                          -{planner.currency.symbol}{expense.amount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
