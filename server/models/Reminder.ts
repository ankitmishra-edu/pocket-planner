import mongoose, { Document, Schema } from 'mongoose';

export interface IReminder extends Document {
  userId: mongoose.Types.ObjectId;
  plannerId?: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  type: 'salary_credit' | 'bill_due' | 'over_budget' | 'custom';
  amount?: number;
  currency?: {
    code: string;
    name: string;
    symbol: string;
  };
  dueDate: Date;
  isRecurring: boolean;
  recurringPattern?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';
    interval: number; // e.g., every 2 weeks
    endDate?: Date;
  };
  isCompleted: boolean;
  completedAt?: Date;
  priority: 'low' | 'medium' | 'high';
  notificationSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reminderSchema = new Schema<IReminder>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  plannerId: {
    type: Schema.Types.ObjectId,
    ref: 'Planner',
    default: null
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  type: {
    type: String,
    required: true,
    enum: ['salary_credit', 'bill_due', 'over_budget', 'custom']
  },
  amount: {
    type: Number,
    min: 0,
    default: null
  },
  currency: {
    code: { type: String },
    name: { type: String },
    symbol: { type: String }
  },
  dueDate: {
    type: Date,
    required: true
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringPattern: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly', 'annually']
    },
    interval: {
      type: Number,
      min: 1,
      default: 1
    },
    endDate: {
      type: Date,
      default: null
    }
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date,
    default: null
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  notificationSent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for performance
reminderSchema.index({ userId: 1 });
reminderSchema.index({ userId: 1, dueDate: 1 });
reminderSchema.index({ userId: 1, isCompleted: 1 });
reminderSchema.index({ dueDate: 1, notificationSent: 1 });

export const Reminder = mongoose.model<IReminder>('Reminder', reminderSchema);
