import { Request, Response } from 'express';
import { Organization, User } from '../models/index.js';
import { AuthRequest } from '../middleware/auth.js';
import bcrypt from 'bcryptjs';

// Create a new organization
export const createOrganization = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description, industry, size, website, address, contactInfo } = req.body;
    const userId = req.user?.id;

    if (!name) {
      res.status(400).json({ error: 'Organization name is required' });
      return;
    }

    // Check if user already owns an organization
    const existingOrg = await Organization.findOne({ ownerId: userId });
    if (existingOrg) {
      res.status(400).json({ error: 'You can only own one organization' });
      return;
    }

    const organization = new Organization({
      name,
      description,
      industry,
      size,
      website,
      address,
      contactInfo,
      ownerId: userId
    });

    await organization.save();

    // Update user to be organization owner
    await User.findByIdAndUpdate(userId, {
      organizationId: organization._id,
      userType: 'organization_member',
      role: 'owner',
      permissions: {
        canCreatePlanners: true,
        canManageExpenses: true,
        canViewReports: true,
        canManageUsers: true,
        canManageOrganization: true
      },
      joinedAt: new Date()
    });

    res.status(201).json({
      message: 'Organization created successfully',
      organization: {
        id: organization._id,
        name: organization.name,
        description: organization.description,
        industry: organization.industry,
        size: organization.size,
        website: organization.website,
        address: organization.address,
        contactInfo: organization.contactInfo,
        settings: organization.settings,
        subscription: organization.subscription,
        ownerId: organization.ownerId,
        isActive: organization.isActive,
        createdAt: organization.createdAt,
        updatedAt: organization.updatedAt
      }
    });
  } catch (error) {
    console.error('Create organization error:', error);
    res.status(500).json({ error: 'Server error during organization creation' });
  }
};

// Get user's organization
export const getOrganization = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    const user = await User.findById(userId);
    if (!user || !user.organizationId) {
      res.status(404).json({ error: 'No organization found' });
      return;
    }

    const organization = await Organization.findById(user.organizationId).populate('ownerId', 'username email firstName lastName');

    if (!organization) {
      res.status(404).json({ error: 'Organization not found' });
      return;
    }

    res.json({
      id: organization._id,
      name: organization.name,
      description: organization.description,
      industry: organization.industry,
      size: organization.size,
      website: organization.website,
      address: organization.address,
      contactInfo: organization.contactInfo,
      settings: organization.settings,
      subscription: organization.subscription,
      owner: organization.ownerId,
      isActive: organization.isActive,
      createdAt: organization.createdAt,
      updatedAt: organization.updatedAt
    });
  } catch (error) {
    console.error('Get organization error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update organization
export const updateOrganization = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { name, description, industry, size, website, address, contactInfo, settings } = req.body;

    const user = await User.findById(userId);
    if (!user || !user.organizationId) {
      res.status(404).json({ error: 'No organization found' });
      return;
    }

    // Check if user has permission to update organization
    if (!user.permissions?.canManageAllOrganizations && !user.permissions?.canManageOrganizationSettings) {
      res.status(403).json({ error: 'You do not have permission to update this organization' });
      return;
    }

    const organization = await Organization.findByIdAndUpdate(
      user.organizationId,
      {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(industry !== undefined && { industry }),
        ...(size !== undefined && { size }),
        ...(website !== undefined && { website }),
        ...(address !== undefined && { address }),
        ...(contactInfo !== undefined && { contactInfo }),
        ...(settings !== undefined && { settings })
      },
      { new: true }
    );

    if (!organization) {
      res.status(404).json({ error: 'Organization not found' });
      return;
    }

    res.json({
      message: 'Organization updated successfully',
      organization: {
        id: organization._id,
        name: organization.name,
        description: organization.description,
        industry: organization.industry,
        size: organization.size,
        website: organization.website,
        address: organization.address,
        contactInfo: organization.contactInfo,
        settings: organization.settings,
        subscription: organization.subscription,
        ownerId: organization.ownerId,
        isActive: organization.isActive,
        createdAt: organization.createdAt,
        updatedAt: organization.updatedAt
      }
    });
  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get organization members
export const getOrganizationMembers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    const user = await User.findById(userId);
    if (!user || !user.organizationId) {
      res.status(404).json({ error: 'No organization found' });
      return;
    }

    // Check if user has permission to view members
    if (!user.permissions?.canManageOrganizationMembers && user.role !== 'Admin' && user.role !== 'SuperAdmin') {
      res.status(403).json({ error: 'You do not have permission to view organization members' });
      return;
    }

    const members = await User.find({ organizationId: user.organizationId })
      .select('-password')
      .sort({ createdAt: 1 });

    const transformedMembers = members.map(member => ({
      id: member._id,
      username: member.username,
      email: member.email,
      firstName: member.firstName,
      lastName: member.lastName,
      role: member.role,
      userType: member.userType,
      invitationStatus: member.invitationStatus,
      permissions: member.permissions,
      jobTitle: member.jobTitle,
      department: member.department,
      isActive: member.isActive,
      joinedAt: member.joinedAt,
      lastLoginAt: member.lastLoginAt,
      createdAt: member.createdAt
    }));

    res.json(transformedMembers);
  } catch (error) {
    console.error('Get organization members error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Send invitation to join organization
export const inviteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { email, role, permissions, jobTitle, department } = req.body;
    const userId = req.user?.id;

    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    const user = await User.findById(userId);
    if (!user || !user.organizationId) {
      res.status(404).json({ error: 'No organization found' });
      return;
    }

    // Check if user has permission to invite users
    if (!user.permissions?.canManageOrganizationMembers) {
      res.status(403).json({ error: 'You do not have permission to invite users' });
      return;
    }

    const organization = await Organization.findById(user.organizationId);
    if (!organization) {
      res.status(404).json({ error: 'Organization not found' });
      return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.organizationId) {
        res.status(400).json({ error: 'User is already part of an organization' });
        return;
      }
      
      // Update existing user with invitation
      await User.findByIdAndUpdate(existingUser._id, {
        organizationId: organization._id,
        userType: 'organization_member',
        role: role || 'member',
        invitationStatus: 'pending',
        invitedBy: userId,
        invitedAt: new Date(),
        permissions: permissions || {
          canCreatePlanners: true,
          canManageExpenses: true,
          canViewReports: true,
          canManageUsers: false,
          canManageOrganization: false
        },
        jobTitle,
        department
      });

      // Here you would typically send an email notification
      // For now, we'll just return success

      res.json({ message: 'Invitation sent to existing user successfully' });
      return;
    }

    // Create new user with pending invitation
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(tempPassword, 12);

    const newUser = new User({
      username: email.split('@')[0] + '_' + Date.now(), // Temporary username
      email,
      password: hashedPassword,
      organizationId: organization._id,
      userType: 'organization_member',
      role: role || 'member',
      invitationStatus: 'pending',
      invitedBy: userId,
      invitedAt: new Date(),
      permissions: permissions || {
        canCreatePlanners: true,
        canManageExpenses: true,
        canViewReports: true,
        canManageUsers: false,
        canManageOrganization: false
      },
      jobTitle,
      department
    });

    await newUser.save();

    // Here you would typically send an email with invitation link and temporary password
    // For now, we'll just return the temporary password for testing

    res.json({ 
      message: 'Invitation sent successfully',
      tempPassword: tempPassword, // Remove this in production
      userId: newUser._id
    });
  } catch (error) {
    console.error('Invite user error:', error);
    res.status(500).json({ error: 'Server error during invitation' });
  }
};

// Update user role and permissions
export const updateUserRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { targetUserId } = req.params;
    const { role, permissions, jobTitle, department } = req.body;
    const userId = req.user?.id;

    const user = await User.findById(userId);
    if (!user || !user.organizationId) {
      res.status(404).json({ error: 'No organization found' });
      return;
    }

    // Check if user has permission to manage users
    if (!user.permissions?.canManageOrganizationMembers) {
      res.status(403).json({ error: 'You do not have permission to update user roles' });
      return;
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser || targetUser.organizationId?.toString() !== user.organizationId.toString()) {
      res.status(404).json({ error: 'User not found in your organization' });
      return;
    }

    // Prevent changing SuperAdmin role
    if (targetUser.role === 'SuperAdmin') {
      res.status(403).json({ error: 'Cannot change SuperAdmin role' });
      return;
    }

    await User.findByIdAndUpdate(targetUserId, {
      ...(role !== undefined && { role }),
      ...(permissions !== undefined && { permissions }),
      ...(jobTitle !== undefined && { jobTitle }),
      ...(department !== undefined && { department })
    });

    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Remove user from organization
export const removeUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { targetUserId } = req.params;
    const userId = req.user?.id;

    const user = await User.findById(userId);
    if (!user || !user.organizationId) {
      res.status(404).json({ error: 'No organization found' });
      return;
    }

    // Check if user has permission to manage users
    if (!user.permissions?.canManageOrganizationMembers) {
      res.status(403).json({ error: 'You do not have permission to remove users' });
      return;
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser || targetUser.organizationId?.toString() !== user.organizationId.toString()) {
      res.status(404).json({ error: 'User not found in your organization' });
      return;
    }

    // Prevent removing SuperAdmin
    if (targetUser.role === 'SuperAdmin') {
      res.status(403).json({ error: 'Cannot remove organization SuperAdmin' });
      return;
    }

    // Remove user from organization (convert back to individual user)
    await User.findByIdAndUpdate(targetUserId, {
      organizationId: null,
      userType: 'individual',
      role: 'member',
      invitationStatus: 'active',
      invitedBy: null,
      invitedAt: null,
      joinedAt: null,
      permissions: {
        canCreatePlanners: true,
        canManageExpenses: true,
        canViewReports: true,
        canManageUsers: false,
        canManageOrganization: false
      },
      jobTitle: null,
      department: null
    });

    res.json({ message: 'User removed from organization successfully' });
  } catch (error) {
    console.error('Remove user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
