import bcrypt from 'bcryptjs';
import RegistrationRequest from '../models/RegistrationRequest.js';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { RequestType, RequestStatus } from '../constants/requestTypes.js';
import { Role } from '../constants/roles.js';
import { getDefaultPermissions } from '../utils/roleUtils.js';
import mongoose from 'mongoose';

/**
 * Submit a new organization registration request
 * Public route
 */
export const submitOrganizationRequest = async (req, res) => {
  try {
    const { name, email, password, organizationName, address, phone, website, description } = req.body;
    
    if (!name || !email || !password || !organizationName) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }
    
    // Check if email already exists in users
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use' });
    }
    
    // Check if email already has a pending request
    const existingRequest = await RegistrationRequest.findOne({ 
      email, 
      type: RequestType.OrganizationRegistration,
      status: RequestStatus.Pending
    });
    
    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending organization registration request' });
    }
    
    // Check if organization name already exists
    const existingOrg = await Organization.findOne({ name: organizationName });
    if (existingOrg) {
      return res.status(400).json({ message: 'Organization name already exists' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create new request
    const newRequest = new RegistrationRequest({
      type: RequestType.OrganizationRegistration,
      name,
      email,
      password: hashedPassword,
      organizationName,
      organizationDetails: {
        address,
        phone,
        website,
        description
      }
    });
    
    await newRequest.save();
    
    // Remove password from the response
    const response = newRequest.toObject();
    delete response.password;
    
    res.status(201).json({
      message: 'Organization registration request submitted successfully',
      request: response
    });
  } catch (error) {
    console.error('Error submitting organization request:', error);
    res.status(500).json({ message: 'Failed to submit organization registration request' });
  }
};

/**
 * Submit a new member addition request
 * Requires authentication, but any user can submit
 */
export const submitMemberRequest = async (req, res) => {
  try {
    const { name, email, password, organizationId } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }
    
    // If no organizationId provided, use the user's organization
    const targetOrgId = organizationId || req.user.organizationId;
    
    // Verify the organization exists
    if (!mongoose.Types.ObjectId.isValid(targetOrgId)) {
      return res.status(400).json({ message: 'Invalid organization ID format' });
    }
    
    const organization = await Organization.findById(targetOrgId);
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // If user is not SuperAdmin, they can only add to their own organization
    if (req.user.role !== Role.SuperAdmin && 
        req.user.organizationId.toString() !== targetOrgId.toString()) {
      return res.status(403).json({ message: 'You can only add members to your own organization' });
    }
    
    // Check if email already exists in users
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use' });
    }
    
    // Check if email already has a pending request
    const existingRequest = await RegistrationRequest.findOne({ 
      email, 
      organizationId: targetOrgId,
      status: RequestStatus.Pending
    });
    
    if (existingRequest) {
      return res.status(400).json({ message: 'There is already a pending request for this email' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create new request
    const newRequest = new RegistrationRequest({
      type: RequestType.MemberAddition,
      name,
      email,
      password: hashedPassword,
      organizationId: targetOrgId
    });
    
    await newRequest.save();
    
    // Remove password from the response
    const response = newRequest.toObject();
    delete response.password;
    
    res.status(201).json({
      message: 'Member addition request submitted successfully',
      request: response
    });
  } catch (error) {
    console.error('Error submitting member request:', error);
    res.status(500).json({ message: 'Failed to submit member addition request' });
  }
};

/**
 * Get all registration requests for SuperAdmin
 */
export const getAllRequests = async (req, res) => {
  try {
    const { type, status } = req.query;
    
    // Build query
    let query = {};
    
    if (type && Object.values(RequestType).includes(type)) {
      query.type = type;
    }
    
    if (status && Object.values(RequestStatus).includes(status)) {
      query.status = status;
    }
    
    // SuperAdmin can see all requests
    // Admins can only see member requests for their organization
    if (req.user.role === Role.Admin) {
      query.type = RequestType.MemberAddition;
      query.organizationId = req.user.organizationId;
    }
    
    // Members should not access this endpoint (handled by middleware)
    
    const requests = await RegistrationRequest.find(query)
      .select('-password')
      .populate('processedBy', 'name email')
      .populate('organizationId', 'name');
    
    res.status(200).json(requests);
  } catch (error) {
    console.error('Error fetching registration requests:', error);
    res.status(500).json({ message: 'Failed to fetch registration requests' });
  }
};

/**
 * Get a single registration request by ID
 */
export const getRequestById = async (req, res) => {
  try {
    const { requestId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: 'Invalid request ID format' });
    }
    
    const request = await RegistrationRequest.findById(requestId)
      .select('-password')
      .populate('processedBy', 'name email')
      .populate('organizationId', 'name');
    
    if (!request) {
      return res.status(404).json({ message: 'Registration request not found' });
    }
    
    // SuperAdmin can see any request
    // Admin can only see member requests for their organization
    if (req.user.role === Role.Admin) {
      if (request.type !== RequestType.MemberAddition || 
          request.organizationId.toString() !== req.user.organizationId.toString()) {
        return res.status(403).json({ message: 'Access denied to this request' });
      }
    }
    
    res.status(200).json(request);
  } catch (error) {
    console.error('Error fetching registration request:', error);
    res.status(500).json({ message: 'Failed to fetch registration request' });
  }
};

/**
 * Process (approve/reject) a registration request
 */
export const processRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action, rejectionReason } = req.body;
    
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Must be approve or reject' });
    }
    
    if (action === 'reject' && !rejectionReason) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: 'Invalid request ID format' });
    }
    
    // Find the request
    const request = await RegistrationRequest.findById(requestId);
    
    if (!request) {
      return res.status(404).json({ message: 'Registration request not found' });
    }
    
    // If already processed
    if (request.status !== RequestStatus.Pending) {
      return res.status(400).json({ 
        message: `Request has already been ${request.status.toLowerCase()}` 
      });
    }
    
    // Validate permissions
    // SuperAdmin can process any request
    // Admin can only process member requests for their organization
    if (req.user.role === Role.Admin) {
      if (request.type !== RequestType.MemberAddition) {
        return res.status(403).json({ 
          message: 'Admins can only process member addition requests' 
        });
      }
      
      if (request.organizationId.toString() !== req.user.organizationId.toString()) {
        return res.status(403).json({ 
          message: 'You can only process requests for your organization' 
        });
      }
    }
    
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      if (action === 'approve') {
        if (request.type === RequestType.OrganizationRegistration) {
          // Create new organization
          const newOrganization = new Organization({
            name: request.organizationName,
            address: request.organizationDetails?.address,
            phone: request.organizationDetails?.phone,
            website: request.organizationDetails?.website,
            description: request.organizationDetails?.description,
            createdBy: req.user._id
          });
          
          await newOrganization.save({ session });
          
          // Create admin user for the organization
          const newUser = new User({
            name: request.name,
            email: request.email,
            password: request.password, // Already hashed
            organizationId: newOrganization._id,
            role: Role.Admin,
            permissions: getDefaultPermissions(Role.Admin)
          });
          
          await newUser.save({ session });
        } else if (request.type === RequestType.MemberAddition) {
          // Create new member user
          const newUser = new User({
            name: request.name,
            email: request.email,
            password: request.password, // Already hashed
            organizationId: request.organizationId,
            role: Role.Member,
            permissions: getDefaultPermissions(Role.Member)
          });
          
          await newUser.save({ session });
        }
        
        // Update request status
        request.status = RequestStatus.Approved;
      } else {
        // Reject the request
        request.status = RequestStatus.Rejected;
        request.rejectionReason = rejectionReason;
      }
      
      request.processedAt = new Date();
      request.processedBy = req.user._id;
      
      await request.save({ session });
      await session.commitTransaction();
      
      // Return updated request without password
      const response = request.toObject();
      delete response.password;
      
      res.status(200).json({
        message: `Request ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
        request: response
      });
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  } catch (error) {
    console.error('Error processing registration request:', error);
    res.status(500).json({ message: 'Failed to process registration request' });
  }
};
