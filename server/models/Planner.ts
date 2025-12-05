import mongoose, { Document, Schema } from 'mongoose';

export interface IPlanner extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  amount: number;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'annually';
  startDate: Date;
  endDate?: Date;
  currency: {
    code: string;
    name: string;
    symbol: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const plannerSchema = new Schema<IPlanner>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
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
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  frequency: {
    type: String,
    required: true,
    enum: ['weekly', 'monthly', 'quarterly', 'annually']
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    default: null
  },
  currency: {
    code: { type: String, required: true },
    name: { type: String, required: true },
    symbol: { type: String, required: true }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
plannerSchema.index({ userId: 1 });
plannerSchema.index({ userId: 1, isActive: 1 });
plannerSchema.index({ startDate: 1 });

export const Planner = mongoose.model<IPlanner>('Planner', plannerSchema);
