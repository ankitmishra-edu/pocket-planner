import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
  userId?: mongoose.Types.ObjectId; // Optional for global categories
  organizationId?: mongoose.Types.ObjectId; // For organization-specific categories
  name: string;
  color: string;
  icon?: string;
  description?: string;
  isDefault: boolean;
  isGlobal: boolean; // New field for global categories
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional for global categories
  },
  organizationId: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: false
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  color: {
    type: String,
    required: true,
    match: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/
  },
  icon: {
    type: String,
    maxlength: 50
  },
  description: {
    type: String,
    trim: true,
    maxlength: 200
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  isGlobal: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for performance
categorySchema.index({ userId: 1 });
categorySchema.index({ organizationId: 1 });
categorySchema.index({ isGlobal: 1 });
categorySchema.index({ userId: 1, name: 1 });
categorySchema.index({ organizationId: 1, name: 1 });
categorySchema.index({ isGlobal: 1, name: 1 });

export const Category = mongoose.model<ICategory>('Category', categorySchema);
