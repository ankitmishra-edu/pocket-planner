import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  preferredCurrency: string;
  phone?: string;
  jobTitle?: string;
  department?: string;
  
  // Organization relationship
  organizationId?: mongoose.Types.ObjectId;
  userType: 'individual' | 'organization_member';
  
  // User role in the system
  role: 'SuperAdmin' | 'Admin' | 'Member';
  
  // Invitation system
  invitationStatus: 'active' | 'pending' | 'expired';
  invitedBy?: mongoose.Types.ObjectId;
  invitedAt?: Date;
  joinedAt?: Date;
  
  // Permissions
  permissions: {
    // Platform-level permissions (primarily for SuperAdmin)
    canApproveOrganizations: boolean;
    canManageAllOrganizations: boolean;
    canManageAllPlanners: boolean;
    canAccessAllData: boolean;
    
    // Organization-level permissions (for Admins)
    canManageOrganizationMembers: boolean;
    canApproveMembers: boolean;
    canManageOrganizationSettings: boolean;
    
    // General permissions (for all users based on role)
    canCreatePlanners: boolean;
    canManageExpenses: boolean;
    canViewReports: boolean;
    canExportData: boolean;
  };
  
  settings: {
    notifications: {
      email: boolean;
      push: boolean;
      reminders: boolean;
      overBudget: boolean;
      monthlyReport: boolean;
    };
    privacy: {
      dataCollection: boolean;
      analytics: boolean;
    };
    security: {
      twoFactorEnabled: boolean;
    };
  };
  
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  profilePicture: {
    type: String,
    default: null
  },
  preferredCurrency: {
    type: String,
    default: 'USD'
  },
  phone: {
    type: String,
    trim: true,
    maxlength: 20
  },
  jobTitle: {
    type: String,
    trim: true,
    maxlength: 100
  },
  department: {
    type: String,
    trim: true,
    maxlength: 100
  },
  
  // Organization relationship
  organizationId: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    default: null
  },
  userType: {
    type: String,
    enum: ['individual', 'organization_member'],
    default: 'individual'
  },
  role: {
    type: String,
    enum: ['SuperAdmin', 'Admin', 'Member'],
    default: 'Member'
  },
  
  // Invitation system
  invitationStatus: {
    type: String,
    enum: ['active', 'pending', 'expired'],
    default: 'active'
  },
  invitedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  invitedAt: {
    type: Date,
    default: null
  },
  joinedAt: {
    type: Date,
    default: null
  },
  
  // Permissions
  permissions: {
    // Platform-level permissions (primarily for SuperAdmin)
    canApproveOrganizations: { type: Boolean, default: false },
    canManageAllOrganizations: { type: Boolean, default: false },
    canManageAllPlanners: { type: Boolean, default: false },
    canAccessAllData: { type: Boolean, default: false },
    
    // Organization-level permissions (for Admins)
    canManageOrganizationMembers: { type: Boolean, default: false },
    canApproveMembers: { type: Boolean, default: false },
    canManageOrganizationSettings: { type: Boolean, default: false },
    
    // General permissions (for all users based on role)
    canCreatePlanners: { type: Boolean, default: true },
    canManageExpenses: { type: Boolean, default: true },
    canViewReports: { type: Boolean, default: true },
    canExportData: { type: Boolean, default: true }
  },
  
  settings: {
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      reminders: { type: Boolean, default: true },
      overBudget: { type: Boolean, default: true },
      monthlyReport: { type: Boolean, default: false }
    },
    privacy: {
      dataCollection: { type: Boolean, default: true },
      analytics: { type: Boolean, default: true }
    },
    security: {
      twoFactorEnabled: { type: Boolean, default: false }
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLoginAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for performance
userSchema.index({ organizationId: 1 });
userSchema.index({ userType: 1 });
userSchema.index({ invitationStatus: 1 });
userSchema.index({ organizationId: 1, role: 1 });

// Note: unique: true automatically creates indexes, so no need for explicit index calls

export const User = mongoose.model<IUser>('User', userSchema);
