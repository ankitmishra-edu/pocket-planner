import { Role, Permission } from '../constants/roles.js';

/**
 * Check if a user has a specific permission
 * @param {Object} user - User object from the database
 * @param {String} permission - Permission to check
 * @returns {Boolean} - Whether the user has the permission
 */
export const checkPermission = (user, permission) => {
  if (!user) return false;
  
  // SuperAdmin and Admin have all permissions
  if (user.role === Role.SuperAdmin || user.role === Role.Admin) {
    return true;
  }
  
  // For Members, check specific permissions
  if (user.role === Role.Member && user.permissions && Array.isArray(user.permissions)) {
    return user.permissions.includes(permission);
  }
  
  return false;
};

/**
 * Get the default permissions for a given role
 * @param {String} role - Role from Role enum
 * @returns {Array} - Array of default permissions for the role
 */
export const getDefaultPermissions = (role) => {
  switch (role) {
    case Role.SuperAdmin:
    case Role.Admin:
      // These roles have all permissions by default
      return Object.values(Permission);
    case Role.Member:
      // Members have a limited set of permissions by default
      return [
        Permission.ViewTasks,
        Permission.ViewProjects,
        Permission.ViewDashboard,
        Permission.AddComments,
        Permission.DownloadFiles
      ];
    default:
      return [];
  }
};

/**
 * Get available roles for a user based on their current role
 * @param {String} currentUserRole - Current user's role
 * @returns {Array} - Array of roles that this user can assign to others
 */
export const getAssignableRoles = (currentUserRole) => {
  switch (currentUserRole) {
    case Role.SuperAdmin:
      // SuperAdmin can assign any role
      return Object.values(Role);
    case Role.Admin:
      // Admin can only assign Member role
      return [Role.Member];
    default:
      // Other roles cannot assign roles
      return [];
  }
};
