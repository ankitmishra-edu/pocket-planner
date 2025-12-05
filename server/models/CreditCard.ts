import mongoose, { Document, Schema } from 'mongoose';

export interface ICreditCard extends Document {
  _id: string;
  organizationId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  cardholderName: string;
  lastFourDigits: string;
  cardType: 'visa' | 'mastercard' | 'amex' | 'discover' | 'other';
  bankName: string;
  cardNickname?: string;
  expiryMonth: number;
  expiryYear: number;
  isActive: boolean;
  isDefault: boolean;
  
  // Card Owner Type
  ownerType: 'user' | 'organization';
  
  // Spending Limits
  monthlyLimit?: number;
  dailyLimit?: number;
  
  // Categories allowed for this card
  allowedCategories?: string[];
  
  // Card metadata
  issuerInfo?: {
    bankCode?: string;
    issuerCountry?: string;
    cardNetwork?: string;
  };
  
  // Security
  isBlocked: boolean;
  blockReason?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

const CreditCardSchema = new Schema<ICreditCard>({
  organizationId: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: function(this: ICreditCard) {
      return this.ownerType === 'organization';
    },
    index: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: function(this: ICreditCard) {
      return this.ownerType === 'user';
    },
    index: true
  },
  cardholderName: {
    type: String,
    required: true,
    trim: true
  },
  lastFourDigits: {
    type: String,
    required: true,
    length: 4,
    match: /^\d{4}$/
  },
  cardType: {
    type: String,
    required: true,
    enum: ['visa', 'mastercard', 'amex', 'discover', 'other'],
    lowercase: true
  },
  bankName: {
    type: String,
    required: true,
    trim: true
  },
  cardNickname: {
    type: String,
    trim: true
  },
  expiryMonth: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  expiryYear: {
    type: Number,
    required: true,
    min: new Date().getFullYear()
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  ownerType: {
    type: String,
    required: true,
    enum: ['user', 'organization']
  },
  monthlyLimit: {
    type: Number,
    min: 0
  },
  dailyLimit: {
    type: Number,
    min: 0
  },
  allowedCategories: [{
    type: String,
    trim: true
  }],
  issuerInfo: {
    bankCode: String,
    issuerCountry: String,
    cardNetwork: String
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  blockReason: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes
CreditCardSchema.index({ organizationId: 1, isActive: 1 });
CreditCardSchema.index({ userId: 1, isActive: 1 });
CreditCardSchema.index({ ownerType: 1, isActive: 1 });

// Virtual for masked card number
CreditCardSchema.virtual('maskedNumber').get(function() {
  return `****-****-****-${this.lastFourDigits}`;
});

// Virtual for expiry display
CreditCardSchema.virtual('expiryDisplay').get(function() {
  return `${this.expiryMonth.toString().padStart(2, '0')}/${this.expiryYear.toString().slice(-2)}`;
});

// Virtual to check if card is expired
CreditCardSchema.virtual('isExpired').get(function() {
  const now = new Date();
  const expiry = new Date(this.expiryYear, this.expiryMonth - 1);
  return now > expiry;
});

// Pre-save middleware to ensure only one default card per owner
CreditCardSchema.pre('save', async function(next) {
  if (this.isDefault && this.isModified('isDefault')) {
    const query: any = { _id: { $ne: this._id }, isDefault: true };
    
    if (this.ownerType === 'organization') {
      query.organizationId = this.organizationId;
    } else {
      query.userId = this.userId;
    }
    
    await mongoose.model('CreditCard').updateMany(query, { isDefault: false });
  }
  next();
});

export const CreditCard = mongoose.model<ICreditCard>('CreditCard', CreditCardSchema);
