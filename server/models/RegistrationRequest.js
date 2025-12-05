import mongoose from 'mongoose';
import { RequestType, RequestStatus } from '../constants/requestTypes.js';

const RegistrationRequestSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: Object.values(RequestType),
    required: true
  },
  status: {
    type: String,
    enum: Object.values(RequestStatus),
    default: RequestStatus.Pending
  },
  // Organization details (for org registration)
  organizationName: {
    type: String,
    required: function() {
      return this.type === RequestType.OrganizationRegistration;
    }
  },
  organizationDetails: {
    address: String,
    phone: String,
    website: String,
    description: String
  },
  // Member details (for both org reg and member addition)
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  // Password will be hashed in the controller before saving
  password: {
    type: String,
    required: true
  },
  // For member addition requests
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: function() {
      return this.type === RequestType.MemberAddition;
    }
  },
  // For request management
  requestedAt: {
    type: Date,
    default: Date.now
  },
  processedAt: {
    type: Date
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectionReason: {
    type: String
  }
});

const RegistrationRequest = mongoose.model('RegistrationRequest', RegistrationRequestSchema);

export default RegistrationRequest;
