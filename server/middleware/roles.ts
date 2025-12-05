import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth.js';
import { hasPermission } from '../utils/roles.js';
import { UserRole } from '../utils/roles.js';
import { IUser } from '../models/User.js';

/**
 * Middleware to check if user has SuperAdmin role
 */
export const requireSuperAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.user.role !== UserRole.SuperAdmin) {
    return res.status(403).json({ error: 'Access denied. SuperAdmin privileges required' });
  }

  next();
};

/**
 * Middleware to check if user is an Admin (either SuperAdmin or organization Admin)
 */
export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.user.role !== UserRole.SuperAdmin && req.user.role !== UserRole.Admin) {
    return res.status(403).json({ error: 'Access denied. Admin privileges required' });
  }

  next();
};

/**
 * Middleware to check for specific permission
 */
export const requirePermission = (permission: keyof IUser['permissions']) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!hasPermission(req.user, permission)) {
      return res.status(403).json({ error: `Access denied. Required permission: ${String(permission)}` });
    }

    next();
  };
};

/**
 * Middleware to check if user belongs to the organization
 */
export const requireOrganizationAccess = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Get organization ID from the request params or body
  const organizationId = req.params.organizationId || req.body.organizationId;

  if (!organizationId) {
    return res.status(400).json({ error: 'Organization ID is required' });
  }

  // SuperAdmins can access any organization
  if (req.user.role === UserRole.SuperAdmin) {
    return next();
  }

  // Check if user belongs to the specified organization
  if (!req.user.organizationId || req.user.organizationId.toString() !== organizationId) {
    return res.status(403).json({ error: 'Access denied. You do not have access to this organization' });
  }

  next();
};
