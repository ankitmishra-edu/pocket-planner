import mongoose, { Document, Schema } from 'mongoose';

export interface IExpense extends Document {
  userId: mongoose.Types.ObjectId;
  plannerId?: mongoose.Types.ObjectId; // Optional for organization expenses
  organizationId?: mongoose.Types.ObjectId; // For organization expenses
  amount: number;
  description: string;
  category: string;
  date: Date;
  currency: {
    code: string;
    name: string;
    symbol: string;
  };
  tags: string[];
  receiptUrl?: string;
  notes?: string;
  
  // Organization Expense Features
  title?: string;
  expenseType?: 'personal' | 'organization';
  organizationCategory?: 'travel' | 'allowance' | 'food' | 'hotel' | 'other';
  subcategory?: string;
  expenseDate?: Date;
  submissionDate?: Date;
  status?: 'draft' | 'submitted' | 'approved' | 'rejected' | 'paid';
  
  // Credit Card Information
  creditCard?: {
    cardId: mongoose.Types.ObjectId;
    lastFourDigits: string;
    cardType: string;
  };
  
  // Document/Receipt Information
  documents?: {
    filename: string;
    originalName: string;
    mimetype: string;
    size: number;
    uploadDate: Date;
    path: string;
  }[];
  
  // Approval Workflow
  approvalHistory?: {
    action: 'submitted' | 'approved' | 'rejected' | 'paid';
    userId: mongoose.Types.ObjectId;
    date: Date;
    comment?: string;
  }[];
  
  // Custom Fields (Organization-specific)
  customFields?: Map<string, any>;
  
  // Accounting Integration
  accountingData?: {
    exportedAt?: Date;
    exportFormat?: string;
    externalId?: string;
    batchId?: string;
  };

  // Location and Travel Details
  location?: {
    from?: string;
    to?: string;
    purpose?: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };

  // Vendor/Merchant Information
  vendor?: {
    name: string;
    taxId?: string;
    address?: string;
    category?: string;
  };

  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  plannerId: {
    type: Schema.Types.ObjectId,
    ref: 'Planner',
    required: false // Optional for organization expenses
  },
  organizationId: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: false,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  category: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  date: {
    type: Date,
    required: true
  },
  currency: {
    code: { type: String, required: true },
    name: { type: String, required: true },
    symbol: { type: String, required: true }
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 30
  }],
  receiptUrl: {
    type: String,
    default: null
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  
  // Organization Expense Features
  title: {
    type: String,
    trim: true
  },
  expenseType: {
    type: String,
    enum: ['personal', 'organization'],
    default: 'personal'
  },
  organizationCategory: {
    type: String,
    enum: ['travel', 'allowance', 'food', 'hotel', 'other']
  },
  subcategory: {
    type: String,
    trim: true
  },
  expenseDate: {
    type: Date
  },
  submissionDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'approved', 'rejected', 'paid'],
    default: 'draft'
  },
  creditCard: {
    cardId: {
      type: Schema.Types.ObjectId,
      ref: 'CreditCard'
    },
    lastFourDigits: String,
    cardType: String
  },
  documents: [{
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    mimetype: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    uploadDate: {
      type: Date,
      default: Date.now
    },
    path: {
      type: String,
      required: true
    }
  }],
  approvalHistory: [{
    action: {
      type: String,
      enum: ['submitted', 'approved', 'rejected', 'paid'],
      required: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    comment: String
  }],
  customFields: {
    type: Map,
    of: Schema.Types.Mixed
  },
  accountingData: {
    exportedAt: Date,
    exportFormat: String,
    externalId: String,
    batchId: String
  },
  location: {
    from: String,
    to: String,
    purpose: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  vendor: {
    name: String,
    taxId: String,
    address: String,
    category: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
expenseSchema.index({ userId: 1 });
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });
expenseSchema.index({ userId: 1, plannerId: 1 });
expenseSchema.index({ date: -1 });

// Organization expense indexes
expenseSchema.index({ organizationId: 1, userId: 1 });
expenseSchema.index({ organizationId: 1, status: 1 });
expenseSchema.index({ organizationId: 1, expenseDate: -1 });
expenseSchema.index({ organizationId: 1, organizationCategory: 1 });
expenseSchema.index({ organizationId: 1, submissionDate: -1 });

// Virtual for formatted amount with currency
expenseSchema.virtual('formattedAmount').get(function() {
  return `${this.currency.symbol}${this.amount.toFixed(2)}`;
});

export const Expense = mongoose.model<IExpense>('Expense', expenseSchema);
