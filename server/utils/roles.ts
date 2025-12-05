import { IUser } from '../models/User.js';

/**
 * Role-based permission setup for VyaServ
 * 
 * SuperAdmin - Platform Admin:
 * 1. Can approve organization creation requests
 * 2. Can create organizations
 * 3. Manage any planner and any organization data
 * 
 * Admin - Organization Admin or Individual User:
 * 1. Can manage organization members/employees
 * 2. Can manage self details and expenses
 * 3. Can approve member addition requests
 * 4. Can view and manage only their organization data
 * 
 * Member - Organization Employee:
 * 1. Can manage their own data
 * 2. Can manage organization data if they have necessary permissions
 */

export enum UserRole {
  SuperAdmin = 'SuperAdmin',
  Admin = 'Admin',
  Member = 'Member'
}

/**
 * Setup default permissions based on role
 */
export function setupRolePermissions(user: IUser, role: UserRole): IUser {
  // Reset all permissions first
  user.permissions = {
    canApproveOrganizations: false,
    canManageAllOrganizations: false,
    canManageAllPlanners: false,
    canAccessAllData: false,
    canManageOrganizationMembers: false,
    canApproveMembers: false,
    canManageOrganizationSettings: false,
    canCreatePlanners: true,
    canManageExpenses: true,
    canViewReports: true,
    canExportData: true
  };

  // Set permissions based on role
  switch (role) {
    case UserRole.SuperAdmin:
      user.permissions.canApproveOrganizations = true;
      user.permissions.canManageAllOrganizations = true;
      user.permissions.canManageAllPlanners = true;
      user.permissions.canAccessAllData = true;
      user.permissions.canManageOrganizationMembers = true;
      user.permissions.canApproveMembers = true;
      user.permissions.canManageOrganizationSettings = true;
      break;
    
    case UserRole.Admin:
      user.permissions.canManageOrganizationMembers = true;
      user.permissions.canApproveMembers = true;
      user.permissions.canManageOrganizationSettings = true;
      break;
    
    case UserRole.Member:
      // Basic permissions are already set by default
      break;
  }

  return user;
}

/**
 * Check if user has specific permissions
 */
export function hasPermission(user: IUser, permission: keyof IUser['permissions']): boolean {
  if (!user || !user.permissions) return false;
  
  // SuperAdmins have all permissions
  if (user.role === UserRole.SuperAdmin) return true;
  
  // Check specific permission
  return !!user.permissions[permission];
}
