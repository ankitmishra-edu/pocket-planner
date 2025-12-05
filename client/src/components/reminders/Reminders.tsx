import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Plus, 
  Bell, 
  Edit, 
  Trash2, 
  Calendar, 
  DollarSign,
  AlertTriangle,
  CreditCard,
  Repeat,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { format, isBefore, isToday, isTomorrow } from 'date-fns';

export default function Reminders() {
  const { 
    reminders, 
    planners, 
    addReminder 
  } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'custom' as 'salary_credit' | 'bill_due' | 'overbudget' | 'custom',
    date: format(new Date(), 'yyyy-MM-dd'),
    isRecurring: false,
    frequency: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly',
    plannerId: ''
  });

  // Sort and categorize reminders
  const categorizedReminders = useMemo(() => {
    const now = new Date();
    const active = reminders.filter(r => r.isActive);
    
    const overdue = active.filter(r => isBefore(r.date, now) && !isToday(r.date));
    const today = active.filter(r => isToday(r.date));
    const tomorrow = active.filter(r => isTomorrow(r.date));
    const upcoming = active.filter(r => !isBefore(r.date, now) && !isToday(r.date) && !isTomorrow(r.date));
    const inactive = reminders.filter(r => !r.isActive);

    return { overdue, today, tomorrow, upcoming, inactive };
  }, [reminders]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.date) {
      alert('Please fill in all required fields');
      return;
    }

    const reminderData = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      date: new Date(formData.date),
      isRecurring: formData.isRecurring,
      frequency: formData.frequency,
      isActive: true,
      plannerId: formData.plannerId || undefined
    };

    addReminder(reminderData);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'custom',
      date: format(new Date(), 'yyyy-MM-dd'),
      isRecurring: false,
      frequency: 'monthly',
      plannerId: ''
    });
    setShowForm(false);
    setEditingId(null);
  };

  const getReminderIcon = (type: string) => {
    switch (type) {
      case 'salary_credit':
        return <DollarSign className="h-5 w-5 text-green-600" />;
      case 'bill_due':
        return <CreditCard className="h-5 w-5 text-red-600" />;
      case 'overbudget':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      default:
        return <Bell className="h-5 w-5 text-blue-600" />;
    }
  };

  const getReminderColor = (type: string) => {
    switch (type) {
      case 'salary_credit':
        return 'bg-green-50 border-green-200';
      case 'bill_due':
        return 'bg-red-50 border-red-200';
      case 'overbudget':
        return 'bg-orange-50 border-orange-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const getPlannerName = (plannerId?: string) => {
    if (!plannerId) return null;
    const planner = planners.find(p => p.id === plannerId);
    return planner ? planner.name : 'Unknown Planner';
  };

  const getTimeStatus = (date: Date) => {
    if (isBefore(date, new Date()) && !isToday(date)) {
      return { label: 'Overdue', color: 'text-red-600' };
    } else if (isToday(date)) {
      return { label: 'Today', color: 'text-orange-600' };
    } else if (isTomorrow(date)) {
      return { label: 'Tomorrow', color: 'text-yellow-600' };
    } else {
      return { label: format(date, 'MMM dd, yyyy'), color: 'text-gray-600' };
    }
  };

  const ReminderCard = ({ reminder }: { reminder: any }) => {
    const timeStatus = getTimeStatus(reminder.date);
    const plannerName = getPlannerName(reminder.plannerId);

    return (
      <div className={`card ${getReminderColor(reminder.type)} border-l-4`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <div className="mt-1">
              {getReminderIcon(reminder.type)}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className="font-semibold text-gray-900">{reminder.title}</h4>
                {reminder.isRecurring && (
                  <span className="inline-flex items-center text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    <Repeat className="h-3 w-3 mr-1" />
                    {reminder.frequency}
                  </span>
                )}
              </div>
              {reminder.description && (
                <p className="text-gray-600 text-sm mb-2">{reminder.description}</p>
              )}
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span className={timeStatus.color}>
                  <Clock className="h-3 w-3 inline mr-1" />
                  {timeStatus.label}
                </span>
                <span className="capitalize">{reminder.type.replace('_', ' ')}</span>
                {plannerName && (
                  <span>
                    <Calendar className="h-3 w-3 inline mr-1" />
                    {plannerName}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {reminder.isActive ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <XCircle className="h-4 w-4 text-gray-400" />
            )}
            <button className="text-gray-400 hover:text-blue-600">
              <Edit className="h-4 w-4" />
            </button>
            <button className="text-gray-400 hover:text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reminders</h1>
          <p className="text-gray-600">Stay on top of your financial commitments</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Reminder</span>
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue</p>
              <p className="text-2xl font-bold text-red-600">{categorizedReminders.overdue.length}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today</p>
              <p className="text-2xl font-bold text-orange-600">{categorizedReminders.today.length}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-full">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tomorrow</p>
              <p className="text-2xl font-bold text-yellow-600">{categorizedReminders.tomorrow.length}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <Calendar className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming</p>
              <p className="text-2xl font-bold text-blue-600">{categorizedReminders.upcoming.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Bell className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Add Reminder Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Reminder' : 'Add New Reminder'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input"
                  placeholder="e.g., Pay electricity bill, Salary credit"
                  required
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="select"
                  required
                >
                  <option value="custom">Custom Reminder</option>
                  <option value="salary_credit">Salary Credit</option>
                  <option value="bill_due">Bill Due</option>
                  <option value="overbudget">Over Budget Alert</option>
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

              {/* Planner (optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Related Planner (Optional)
                </label>
                <select
                  value={formData.plannerId}
                  onChange={(e) => setFormData({ ...formData, plannerId: e.target.value })}
                  className="select"
                >
                  <option value="">No planner</option>
                  {planners.map((planner) => (
                    <option key={planner.id} value={planner.id}>
                      {planner.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recurring */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isRecurring"
                  checked={formData.isRecurring}
                  onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                  className="rounded border-gray-300 text-primary-600"
                />
                <label htmlFor="isRecurring" className="text-sm font-medium text-gray-700">
                  Recurring reminder
                </label>
              </div>

              {/* Frequency (if recurring) */}
              {formData.isRecurring && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency
                  </label>
                  <select
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
                    className="select"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              )}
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
                placeholder="Additional details about this reminder..."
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
                {editingId ? 'Update Reminder' : 'Create Reminder'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reminder Sections */}
      {reminders.length === 0 ? (
        <div className="card text-center py-12">
          <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No reminders yet</h3>
          <p className="text-gray-600 mb-4">Set up reminders to stay on top of your financial commitments</p>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            Create Your First Reminder
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overdue */}
          {categorizedReminders.overdue.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-red-600 mb-4 flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Overdue ({categorizedReminders.overdue.length})
              </h3>
              <div className="space-y-3">
                {categorizedReminders.overdue.map((reminder) => (
                  <ReminderCard key={reminder.id} reminder={reminder} />
                ))}
              </div>
            </div>
          )}

          {/* Today */}
          {categorizedReminders.today.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-orange-600 mb-4 flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Today ({categorizedReminders.today.length})
              </h3>
              <div className="space-y-3">
                {categorizedReminders.today.map((reminder) => (
                  <ReminderCard key={reminder.id} reminder={reminder} />
                ))}
              </div>
            </div>
          )}

          {/* Tomorrow */}
          {categorizedReminders.tomorrow.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-yellow-600 mb-4 flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Tomorrow ({categorizedReminders.tomorrow.length})
              </h3>
              <div className="space-y-3">
                {categorizedReminders.tomorrow.map((reminder) => (
                  <ReminderCard key={reminder.id} reminder={reminder} />
                ))}
              </div>
            </div>
          )}

          {/* Upcoming */}
          {categorizedReminders.upcoming.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Upcoming ({categorizedReminders.upcoming.length})
              </h3>
              <div className="space-y-3">
                {categorizedReminders.upcoming.map((reminder) => (
                  <ReminderCard key={reminder.id} reminder={reminder} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
