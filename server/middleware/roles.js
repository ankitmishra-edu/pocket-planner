import { Role, Permission } from '../constants/roles.js';
import { checkPermission } from '../utils/roleUtils.js';

/**
 * Middleware to check if the user is a SuperAdmin
 */
export const requireSuperAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== Role.SuperAdmin) {
    return res.status(403).json({ message: 'Access denied. SuperAdmin role required.' });
  }
  next();
};

/**
 * Middleware to check if the user is an Admin or SuperAdmin
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user || (req.user.role !== Role.Admin && req.user.role !== Role.SuperAdmin)) {
    return res.status(403).json({ message: 'Access denied. Admin role required.' });
  }
  next();
};

/**
 * Middleware to check if the user has a specific permission
 * For Member roles, checks explicit permissions
 * For Admin and SuperAdmin, automatically granted access
 */
export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // SuperAdmins and Admins have all permissions
    if (req.user.role === Role.SuperAdmin || req.user.role === Role.Admin) {
      return next();
    }
    
    // For Members, check specific permissions
    if (req.user.role === Role.Member) {
      if (!checkPermission(req.user, permission)) {
        return res.status(403).json({ 
          message: `Access denied. Required permission: ${permission}` 
        });
      }
    }
    
    next();
  };
};

/**
 * Middleware to ensure the user belongs to the specified organization
 * SuperAdmins can access any organization
 */
export const requireOrganizationAccess = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  
  // SuperAdmins can access any organization
  if (req.user.role === Role.SuperAdmin) {
    return next();
  }
  
  // Get organization ID from params or body
  const organizationId = req.params.organizationId || req.body.organizationId;
  
  if (!organizationId) {
    return res.status(400).json({ message: 'Organization ID is required' });
  }
  
  // Check if user belongs to the specified organization
  if (req.user.organizationId.toString() !== organizationId.toString()) {
    return res.status(403).json({ message: 'Access denied to this organization' });
  }
  
  next();
};
