import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { setupRolePermissions, UserRole } from '../utils/roles.js';

/**
 * Get all users with role information
 * (SuperAdmin only)
 */
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== UserRole.SuperAdmin) {
      res.status(403).json({ error: 'Access denied. SuperAdmin privileges required' });
      return;
    }

    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Get organization users
 * (SuperAdmin or organization Admin only)
 */
export const getOrganizationUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { organizationId } = req.params;

    if (!organizationId) {
      res.status(400).json({ error: 'Organization ID is required' });
      return;
    }

    // Check if user is SuperAdmin or belongs to the organization and is an Admin
    const isSuperAdmin = req.user?.role === UserRole.SuperAdmin;
    const isOrgAdmin = 
      req.user?.role === UserRole.Admin && 
      req.user?.organizationId?.toString() === organizationId;

    if (!isSuperAdmin && !isOrgAdmin) {
      res.status(403).json({ error: 'Access denied. Admin privileges required' });
      return;
    }

    const users = await User.find({ organizationId }).select('-password');
    res.json(users);
  } catch (error) {
    console.error('Get organization users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Update user role
 * (SuperAdmin can update any role, Org Admin can only update members in their org)
 */
export const updateUserRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!userId || !role) {
      res.status(400).json({ error: 'User ID and role are required' });
      return;
    }

    // Validate role
    if (!Object.values(UserRole).includes(role)) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }

    // Find the target user
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Check permissions
    const isSuperAdmin = req.user?.role === UserRole.SuperAdmin;
    const isOrgAdmin = 
      req.user?.role === UserRole.Admin && 
      req.user?.organizationId?.toString() === targetUser.organizationId?.toString();

    // Only SuperAdmins can create other SuperAdmins
    if (role === UserRole.SuperAdmin && !isSuperAdmin) {
      res.status(403).json({ error: 'Only SuperAdmins can assign SuperAdmin role' });
      return;
    }

    // Organization Admins can only update roles within their organization
    if (!isSuperAdmin && !isOrgAdmin) {
      res.status(403).json({ error: 'Access denied. You cannot modify this user' });
      return;
    }

    // Organization Admins cannot modify other Admins
    if (!isSuperAdmin && targetUser.role === UserRole.Admin) {
      res.status(403).json({ error: 'Organization Admins cannot modify other Admin accounts' });
      return;
    }

    // Set new role and appropriate permissions
    targetUser.role = role;
    setupRolePermissions(targetUser, role);

    await targetUser.save();
    res.json({ message: 'User role updated successfully', user: targetUser });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Update user permissions
 * (SuperAdmin can update any permissions, Org Admin can only update member permissions)
 */
export const updateUserPermissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { permissions } = req.body;

    if (!userId || !permissions) {
      res.status(400).json({ error: 'User ID and permissions are required' });
      return;
    }

    // Find the target user
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Check access permissions
    const isSuperAdmin = req.user?.role === UserRole.SuperAdmin;
    const isOrgAdmin = 
      req.user?.role === UserRole.Admin && 
      req.user?.organizationId?.toString() === targetUser.organizationId?.toString();

    if (!isSuperAdmin && !isOrgAdmin) {
      res.status(403).json({ error: 'Access denied. You cannot modify this user' });
      return;
    }

    // Organization Admins cannot modify other Admins
    if (!isSuperAdmin && targetUser.role === UserRole.Admin) {
      res.status(403).json({ error: 'Organization Admins cannot modify Admin permissions' });
      return;
    }

    // Organization Admins cannot assign platform-level permissions
    if (!isSuperAdmin) {
      // Prevent setting platform-level permissions
      delete permissions.canApproveOrganizations;
      delete permissions.canManageAllOrganizations;
      delete permissions.canManageAllPlanners;
      delete permissions.canAccessAllData;
    }

    // Update permissions
    targetUser.permissions = {
      ...targetUser.permissions,
      ...permissions
    };

    await targetUser.save();
    res.json({ message: 'User permissions updated successfully', user: targetUser });
  } catch (error) {
    console.error('Update user permissions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
