import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { 
  Plus, 
  DollarSign, 
  Edit, 
  Trash2, 
  Tag, 
  Search,
  TrendingDown,
  PieChart,
  BarChart3,
  Download,
  Upload,
  FileText
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { expensesToCSV, csvToExpenses, downloadCSV, generateSampleCSV } from '../../utils/csvUtils';

export default function Expenses() {
  const { 
    expenses,
    fetchExpenses,
    planners,
    fetchPlanners,
    categories,
    fetchCategories,
    selectedCurrency, 
    currencies,
    addExpense, 
    updateExpense, 
    deleteExpense,
    addCategory 
  } = useAppContext();

  useEffect(() => {
    fetchExpenses();
    fetchPlanners();
    fetchCategories();
  }, []);

  const [showForm, setShowForm] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPlanner, setFilterPlanner] = useState('');
  const [dateRange, setDateRange] = useState<'all' | 'thisMonth' | 'lastMonth' | 'custom'>('all');
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    plannerId: '',
    amount: '',
    description: '',
    category: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    currency: selectedCurrency,
    tags: ''
  });

  const [newCategoryData, setNewCategoryData] = useState({
    name: '',
    color: '#10B981'
  });

  // Helper function for safely parsing dates
  const safeParseDate = (dateString: string | Date): Date | null => {
    if (!dateString) return null;
    
    let date: Date;
    if (dateString instanceof Date) {
      date = dateString;
    } else {
      // Handle different date formats
      try {
        date = new Date(dateString);
        
        // Check if valid date (will return NaN for invalid dates)
        if (isNaN(date.getTime())) {
          return null;
        }
      } catch (error) {
        console.error(`Failed to parse date: ${dateString}`, error);
        return null;
      }
    }
    
    return date;
  };

  // Filter and search expenses
  const filteredExpenses = useMemo(() => {
    let filtered = expenses;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(expense =>
        expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filterCategory) {
      filtered = filtered.filter(expense => expense.category === filterCategory);
    }

    // Planner filter
    if (filterPlanner) {
      filtered = filtered.filter(expense => expense.plannerId === filterPlanner);
    }

    // Date range filter
    if (dateRange === 'thisMonth') {
      const now = new Date();
      const start = startOfMonth(now);
      const end = endOfMonth(now);
      filtered = filtered.filter(expense => {
        const expenseDate = safeParseDate(expense.date);
        return expenseDate ? isWithinInterval(expenseDate, { start, end }) : false;
      });
    } else if (dateRange === 'lastMonth') {
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const start = startOfMonth(lastMonth);
      const end = endOfMonth(lastMonth);
      filtered = filtered.filter(expense => {
        const expenseDate = safeParseDate(expense.date);
        return expenseDate ? isWithinInterval(expenseDate, { start, end }) : false;
      });
    }

    return filtered.sort((a, b) => {
      const dateA = safeParseDate(a.date);
      const dateB = safeParseDate(b.date);
      
      // Handle cases where one or both dates are invalid
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;  // Invalid dates go at the end
      if (!dateB) return -1;
      
      return dateB.getTime() - dateA.getTime();
    });
  }, [expenses, searchTerm, filterCategory, filterPlanner, dateRange]);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const avgPerDay = filteredExpenses.length > 0 ? total / filteredExpenses.length : 0;
    const categoryBreakdown = filteredExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      count: filteredExpenses.length,
      avgPerDay,
      categoryBreakdown
    };
  }, [filteredExpenses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.plannerId || !formData.amount || !formData.description || !formData.category) {
      alert('Please fill in all required fields');
      return;
    }

    const expenseData = {
      plannerId: formData.plannerId,
      amount: parseFloat(formData.amount),
      description: formData.description,
      category: formData.category,
      date: new Date(formData.date),
      currency: formData.currency,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : []
    };

    if (editingId) {
      updateExpense(editingId, expenseData);
    } else {
      addExpense(expenseData);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      plannerId: '',
      amount: '',
      description: '',
      category: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      currency: selectedCurrency,
      tags: ''
    });
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (expense: any) => {
    setFormData({
      plannerId: expense.plannerId,
      amount: expense.amount.toString(),
      description: expense.description,
      category: expense.category,
      date: format(expense.date, 'yyyy-MM-dd'),
      currency: expense.currency,
      tags: expense.tags ? expense.tags.join(', ') : ''
    });
    setEditingId(expense.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this expense?')) {
      deleteExpense(id);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryData.name) return;

    addCategory({
      name: newCategoryData.name,
      color: newCategoryData.color
    });

    setNewCategoryData({ name: '', color: '#10B981' });
    setShowNewCategory(false);
  };

  const getPlannerName = (plannerId: string) => {
    const planner = planners.find(p => p.id === plannerId);
    return planner ? planner.name : 'Unknown Planner';
  };

  const getCategoryColor = (categoryName: string) => {
    const category = categories.find(c => c.name === categoryName);
    return category ? category.color : '#6B7280';
  };

  // CSV Export functionality
  const handleExportCSV = () => {
    const csvContent = expensesToCSV(filteredExpenses, getPlannerName);
    const filename = `expenses_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    downloadCSV(csvContent, filename);
  };

  // CSV Import functionality
  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const csvContent = e.target?.result as string;
      if (!csvContent) return;

      const getPlannerByName = (name: string) => {
        const planner = planners.find(p => p.name.toLowerCase() === name.toLowerCase());
        return planner ? planner.id : null;
      };

      const getOrCreateCategory = (name: string) => {
        const existingCategory = categories.find(c => c.name.toLowerCase() === name.toLowerCase());
        if (existingCategory) {
          return existingCategory.name;
        }
        
        // Create new category
        addCategory({
          name: name,
          color: '#6B7280'
        });
        return name;
      };

      const result = csvToExpenses(
        csvContent,
        currencies,
        selectedCurrency,
        getPlannerByName,
        getOrCreateCategory
      );

      if (result.errors.length > 0) {
        setImportErrors(result.errors);
        setShowImportDialog(true);
      }

      // Add successfully parsed expenses
      result.expenses.forEach(expenseData => {
        // Use first planner if no planner mapping found
        const plannerId = planners.length > 0 ? planners[0].id : '';
        if (plannerId) {
          addExpense({
            ...expenseData,
            plannerId
          });
        }
      });

      // Show success message
      if (result.expenses.length > 0) {
        alert(`Successfully imported ${result.expenses.length} expenses!`);
      }
    };

    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Download sample CSV
  const handleDownloadSample = () => {
    const sampleCSV = generateSampleCSV();
    downloadCSV(sampleCSV, 'sample_expenses.csv');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expenses</h1>
          <p className="text-gray-600">Track and manage your expenses</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleDownloadSample}
            className="btn-outline flex items-center space-x-2"
          >
            <FileText className="h-4 w-4" />
            <span>Sample CSV</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="btn-outline flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleImportCSV}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-outline flex items-center space-x-2 w-full"
            >
              <Upload className="h-4 w-4" />
              <span>Import CSV</span>
            </button>
          </div>
          <button
            onClick={() => setShowNewCategory(true)}
            className="btn-outline flex items-center space-x-2"
          >
            <Tag className="h-4 w-4" />
            <span>Add Category</span>
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                {selectedCurrency.symbol}{stats.total.toFixed(2)}
              </p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Count</p>
              <p className="text-2xl font-bold text-blue-600">{stats.count}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Amount</p>
              <p className="text-2xl font-bold text-purple-600">
                {selectedCurrency.symbol}{stats.avgPerDay.toFixed(2)}
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <PieChart className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Categories</p>
              <p className="text-2xl font-bold text-green-600">
                {Object.keys(stats.categoryBreakdown).length}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <Tag className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>

          {/* Category Filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="select"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>

          {/* Planner Filter */}
          <select
            value={filterPlanner}
            onChange={(e) => setFilterPlanner(e.target.value)}
            className="select"
          >
            <option value="">All Planners</option>
            {planners.map((planner) => (
              <option key={planner.id} value={planner.id}>
                {planner.name}
              </option>
            ))}
          </select>

          {/* Date Range Filter */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="select"
          >
            <option value="all">All Time</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
          </select>
        </div>
      </div>

      {/* Add/Edit Expense Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Expense' : 'Add New Expense'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Planner */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Planner *
                </label>
                <select
                  value={formData.plannerId}
                  onChange={(e) => setFormData({ ...formData, plannerId: e.target.value })}
                  className="select"
                  required
                >
                  <option value="">Select a planner</option>
                  {planners.map((planner) => (
                    <option key={planner.id} value={planner.id}>
                      {planner.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="input"
                  placeholder="0.00"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="select"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="input"
                  required
                />
              </div>

              {/* Currency */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Currency
                </label>
                <select
                  value={formData.currency.code}
                  onChange={(e) => {
                    const currency = currencies.find(c => c.code === e.target.value);
                    if (currency) setFormData({ ...formData, currency });
                  }}
                  className="select"
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="input"
                  placeholder="food, restaurant, lunch"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input"
                placeholder="What was this expense for?"
                required
              />
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={resetForm}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editingId ? 'Update Expense' : 'Add Expense'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Category Form */}
      {showNewCategory && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Category</h3>
          <form onSubmit={handleAddCategory} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={newCategoryData.name}
                  onChange={(e) => setNewCategoryData({ ...newCategoryData, name: e.target.value })}
                  className="input"
                  placeholder="e.g., Groceries, Gas"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <input
                  type="color"
                  value={newCategoryData.color}
                  onChange={(e) => setNewCategoryData({ ...newCategoryData, color: e.target.value })}
                  className="input h-10"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowNewCategory(false)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Add Category
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Import Error Dialog */}
      {showImportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Import Warnings</h3>
            <div className="max-h-60 overflow-y-auto mb-4">
              {importErrors.map((error, index) => (
                <div key={index} className="text-sm text-red-600 mb-2 p-2 bg-red-50 rounded">
                  {error}
                </div>
              ))}
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowImportDialog(false);
                  setImportErrors([]);
                }}
                className="btn-primary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Import Instructions */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">📄 CSV Import/Export Guide</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <h4 className="font-medium text-blue-800 mb-2">📥 Importing Expenses</h4>
            <ul className="space-y-1 text-blue-700">
              <li>• Click "Sample CSV" to download a template</li>
              <li>• Required columns: Date, Description, Amount, Category</li>
              <li>• Date format: YYYY-MM-DD (e.g., 2024-01-15)</li>
              <li>• Use "Import CSV" to upload your file</li>
              <li>• New categories will be created automatically</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-blue-800 mb-2">📤 Exporting Expenses</h4>
            <ul className="space-y-1 text-blue-700">
              <li>• Click "Export CSV" to download current expenses</li>
              <li>• Filtered data will be exported</li>
              <li>• Use filters to export specific data sets</li>
              <li>• Open in Excel, Google Sheets, or any CSV editor</li>
              <li>• Perfect for backup and analysis</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Expenses List */}
      {filteredExpenses.length === 0 ? (
        <div className="card text-center py-12">
          <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No expenses found</h3>
          <p className="text-gray-600 mb-4">
            {expenses.length === 0 
              ? "Start tracking your expenses by adding your first expense"
              : "No expenses match your current filters"
            }
          </p>
          {expenses.length === 0 && (
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary"
            >
              Add Your First Expense
            </button>
          )}
        </div>
      ) : (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Expenses ({filteredExpenses.length})
          </h3>
          <div className="space-y-4">
            {filteredExpenses.map((expense) => (
              <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: getCategoryColor(expense.category) }}
                    />
                    <h4 className="font-medium text-gray-900">{expense.description}</h4>
                    <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                      {expense.category}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>{getPlannerName(expense.plannerId)}</span>
                    <span>{safeParseDate(expense.date) ? format(safeParseDate(expense.date) as Date, 'MMM dd, yyyy') : 'Invalid Date'}</span>
                    {expense.tags && expense.tags.length > 0 && (
                      <div className="flex space-x-1">
                        {expense.tags.map((tag, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-semibold text-red-600">
                      -{expense.currency.symbol}{expense.amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">{expense.currency.code}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(expense)}
                      className="text-gray-400 hover:text-blue-600"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
