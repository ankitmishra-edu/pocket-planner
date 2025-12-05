import User from '../models/User.js';
import { Role, Permission } from '../constants/roles.js';
import { checkPermission } from '../utils/roleUtils.js';

/**
 * Get all users in the system (SuperAdmin only)
 */
export const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    
    let query = {};
    if (role && Object.values(Role).includes(role)) {
      query.role = role;
    }
    
    const users = await User.find(query).select('-password');
    return res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({ message: 'Failed to fetch users' });
  }
};

/**
 * Get all users for a specific organization (SuperAdmin or org Admin)
 */
export const getOrganizationUsers = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const { role } = req.query;
    
    // Check if user is part of this organization or SuperAdmin
    if (req.user.role !== Role.SuperAdmin && 
        req.user.organizationId.toString() !== organizationId) {
      return res.status(403).json({ message: 'Access denied to this organization' });
    }
    
    let query = { organizationId };
    if (role && Object.values(Role).includes(role)) {
      query.role = role;
    }
    
    const users = await User.find(query).select('-password');
    return res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching organization users:', error);
    return res.status(500).json({ message: 'Failed to fetch organization users' });
  }
};

/**
 * Update a user's role (SuperAdmin can update to any role, Admin can only update to Member)
 */
export const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    
    if (!role || !Object.values(Role).includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified' });
    }
    
    const userToUpdate = await User.findById(userId);
    
    if (!userToUpdate) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check permission rules
    // 1. SuperAdmin can update any user's role
    // 2. Admin can only update users in their org and only to Member role
    // 3. Cannot update your own role
    if (userId === req.user._id.toString()) {
      return res.status(403).json({ message: 'Cannot update your own role' });
    }
    
    if (req.user.role === Role.Admin) {
      // Admins can only update users in their own org
      if (userToUpdate.organizationId.toString() !== req.user.organizationId.toString()) {
        return res.status(403).json({ message: 'Cannot update users from other organizations' });
      }
      
      // Admins can only set role to Member
      if (role !== Role.Member) {
        return res.status(403).json({ message: 'Admins can only set users to Member role' });
      }
      
      // Admins cannot demote other admins
      if (userToUpdate.role === Role.Admin) {
        return res.status(403).json({ message: 'Admins cannot modify other admin accounts' });
      }
    }
    
    userToUpdate.role = role;
    
    // Reset permissions based on new role
    userToUpdate.permissions = [];
    
    await userToUpdate.save();
    
    return res.status(200).json({ 
      message: 'User role updated successfully',
      user: {
        _id: userToUpdate._id,
        name: userToUpdate.name,
        email: userToUpdate.email,
        role: userToUpdate.role
      }
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    return res.status(500).json({ message: 'Failed to update user role' });
  }
};

/**
 * Update a user's specific permissions (for Members)
 */
export const updateUserPermissions = async (req, res) => {
  try {
    const { userId } = req.params;
    const { permissions } = req.body;
    
    if (!Array.isArray(permissions)) {
      return res.status(400).json({ message: 'Permissions must be an array' });
    }
    
    // Validate that all permissions are valid
    const invalidPermissions = permissions.filter(p => !Object.values(Permission).includes(p));
    if (invalidPermissions.length > 0) {
      return res.status(400).json({ 
        message: 'Invalid permissions specified', 
        invalidPermissions 
      });
    }
    
    const userToUpdate = await User.findById(userId);
    
    if (!userToUpdate) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check permission rules
    // 1. Can only update permissions for Members, not Admins or SuperAdmins
    if (userToUpdate.role !== Role.Member) {
      return res.status(400).json({ 
        message: 'Cannot set specific permissions for non-Member roles' 
      });
    }
    
    // 2. Admins can only update users in their organization
    if (req.user.role === Role.Admin && 
        userToUpdate.organizationId.toString() !== req.user.organizationId.toString()) {
      return res.status(403).json({ message: 'Cannot update users from other organizations' });
    }
    
    userToUpdate.permissions = permissions;
    await userToUpdate.save();
    
    return res.status(200).json({ 
      message: 'User permissions updated successfully',
      user: {
        _id: userToUpdate._id,
        name: userToUpdate.name,
        email: userToUpdate.email,
        role: userToUpdate.role,
        permissions: userToUpdate.permissions
      }
    });
  } catch (error) {
    console.error('Error updating user permissions:', error);
    return res.status(500).json({ message: 'Failed to update user permissions' });
  }
};
