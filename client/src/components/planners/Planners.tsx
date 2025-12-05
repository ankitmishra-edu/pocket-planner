import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Plus, Calendar, DollarSign, Edit, Trash2, Clock, Eye } from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import PlannerDetailView from './PlannerDetailView';
import { Planner } from '../../types';

export default function Planners() {
  const { planners, fetchPlanners, addPlanner, updatePlanner, deletePlanner, selectedCurrency, currencies } = useAppContext();
  
  const [selectedPlanner, setSelectedPlanner] = useState<Planner | null>(null);
  
  // Helper function to safely format dates
  const safeFormatDate = (date: any, formatString: string): string => {
    if (!date) return '';
    
    // Try to parse the date if it's a string
    let dateObj = date;
    if (typeof date === 'string') {
      dateObj = parseISO(date);
    } else if (!(date instanceof Date)) {
      dateObj = new Date(date);
    }
    
    // Check if the date is valid
    if (!isValid(dateObj)) {
      return '';
    }
    
    return format(dateObj, formatString);
  };
  
  useEffect(() => {
    fetchPlanners();
  }, []);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    initialAmount: '',
    frequency: 'monthly' as 'weekly' | 'monthly' | 'quarterly' | 'annually',
    startDate: '',
    endDate: '',
    currency: selectedCurrency
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.initialAmount || !formData.startDate) {
      alert('Please fill in all required fields');
      return;
    }

    const plannerData = {
      name: formData.name,
      description: formData.description,
      amount: parseFloat(formData.initialAmount),
      frequency: formData.frequency,
      startDate: new Date(formData.startDate),
      endDate: formData.endDate ? new Date(formData.endDate) : undefined,
      currency: formData.currency
    };

    if (editingId) {
      updatePlanner(editingId, plannerData);
    } else {
      addPlanner(plannerData);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      initialAmount: '',
      frequency: 'monthly',
      startDate: '',
      endDate: '',
      currency: selectedCurrency
    });
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (planner: any) => {
    setFormData({
      name: planner.name,
      description: planner.description || '',
      initialAmount: planner.amount.toString(),
      frequency: planner.frequency,
      startDate: safeFormatDate(planner.startDate, 'yyyy-MM-dd'),
      endDate: planner.endDate ? safeFormatDate(planner.endDate, 'yyyy-MM-dd') : '',
      currency: planner.currency
    });
    setEditingId(planner.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this planner? All associated expenses will also be deleted.')) {
      deletePlanner(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Planners</h1>
          <p className="text-gray-600">Manage your income sources and budget planners</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Planner</span>
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Planner' : 'Add New Planner'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  placeholder="e.g., Monthly Salary, Freelance Project"
                  required
                />
              </div>

              {/* Initial Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.initialAmount}
                  onChange={(e) => setFormData({ ...formData, initialAmount: e.target.value })}
                  className="input"
                  placeholder="0.00"
                  required
                />
              </div>

              {/* Frequency */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Frequency *
                </label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
                  className="select"
                  required
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="annually">Annually</option>
                </select>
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

              {/* Start Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="input"
                  required
                />
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date (Optional)
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="input"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="textarea"
                rows={3}
                placeholder="Optional description for this planner..."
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
                {editingId ? 'Update Planner' : 'Create Planner'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Planners List */}
      {planners.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No planners yet</h3>
          <p className="text-gray-600 mb-4">Create your first planner to start tracking your finances</p>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            Add Your First Planner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {planners.map((planner) => (
            <div key={planner.id} className="group relative">
              {/* Modern Card with Glass Effect */}
              <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                {/* Header Section */}
                <div className="flex justify-between items-start mb-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {planner.name}
                    </h3>
                    {planner.description && (
                      <p className="text-gray-600 text-sm leading-relaxed">{planner.description}</p>
                    )}
                  </div>
                  <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setSelectedPlanner(planner)}
                      className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(planner)}
                      className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(planner.id)}
                      className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Amount Badge */}
                <div className="mb-6">
                  <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg">
                    <DollarSign className="h-5 w-5 mr-2" />
                    <span className="text-lg font-bold">
                      {planner.currency.symbol}{planner.amount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600 mx-auto mb-2">
                      <Clock className="h-5 w-5" />
                    </div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Frequency</p>
                    <p className="text-sm font-semibold text-gray-900 capitalize">{planner.frequency}</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-100 text-purple-600 mx-auto mb-2">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Start Date</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {safeFormatDate(planner.startDate, 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {planner.currency.code}
                    </span>
                    {planner.endDate && (
                      <span className="text-xs text-gray-500">
                        Until {safeFormatDate(planner.endDate, 'MMM yyyy')}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">
                    {safeFormatDate(planner.createdAt, 'MMM dd')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Planner Detail View Modal */}
      {selectedPlanner && (
        <PlannerDetailView 
          planner={selectedPlanner} 
          onClose={() => setSelectedPlanner(null)} 
        />
      )}
    </div>
  );
}
