import mongoose, { Document, Schema } from 'mongoose';

export interface IOrganization extends Document {
  name: string;
  description?: string;
  industry?: string;
  size: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  website?: string;
  logo?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  contactInfo?: {
    email?: string;
    phone?: string;
  };
  settings: {
    defaultCurrency: string;
    timezone: string;
    fiscalYearStart: number; // Month (1-12)
    features: {
      multiCurrency: boolean;
      advancedReporting: boolean;
      integrations: boolean;
      customCategories: boolean;
    };
  };
  subscription: {
    plan: 'free' | 'pro' | 'enterprise';
    status: 'active' | 'inactive' | 'suspended' | 'cancelled';
    startDate: Date;
    endDate?: Date;
    userLimit: number;
  };
  ownerId: mongoose.Types.ObjectId; // The user who created/owns the organization
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>({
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
  industry: {
    type: String,
    trim: true,
    maxlength: 100
  },
  size: {
    type: String,
    enum: ['startup', 'small', 'medium', 'large', 'enterprise'],
    default: 'small'
  },
  website: {
    type: String,
    trim: true
  },
  logo: {
    type: String,
    default: null
  },
  address: {
    street: { type: String, trim: true, maxlength: 200 },
    city: { type: String, trim: true, maxlength: 100 },
    state: { type: String, trim: true, maxlength: 100 },
    country: { type: String, trim: true, maxlength: 100 },
    zipCode: { type: String, trim: true, maxlength: 20 }
  },
  contactInfo: {
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true }
  },
  settings: {
    defaultCurrency: {
      type: String,
      default: 'USD'
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    fiscalYearStart: {
      type: Number,
      min: 1,
      max: 12,
      default: 1 // January
    },
    features: {
      multiCurrency: { type: Boolean, default: true },
      advancedReporting: { type: Boolean, default: false },
      integrations: { type: Boolean, default: false },
      customCategories: { type: Boolean, default: true }
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'cancelled'],
      default: 'active'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date,
      default: null
    },
    userLimit: {
      type: Number,
      default: 5 // Free plan limit
    }
  },
  ownerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
organizationSchema.index({ ownerId: 1 });
organizationSchema.index({ name: 1 });
organizationSchema.index({ 'subscription.status': 1 });
organizationSchema.index({ isActive: 1 });

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
