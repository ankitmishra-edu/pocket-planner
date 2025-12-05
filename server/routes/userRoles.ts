import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { requireSuperAdmin, requireAdmin } from '../middleware/roles.js';
import { 
  getAllUsers, 
  getOrganizationUsers, 
  updateUserRole, 
  updateUserPermissions 
} from '../controllers/userRoleController.js';

const router = express.Router();

// All routes are protected
router.use(authenticateToken);

// SuperAdmin only routes
router.get('/', requireSuperAdmin, getAllUsers);

// Organization routes (SuperAdmin or organization Admin)
router.get('/organization/:organizationId', requireAdmin, getOrganizationUsers);

// User role and permission management
router.put('/:userId/role', requireAdmin, updateUserRole);
router.put('/:userId/permissions', requireAdmin, updateUserPermissions);

export default router;
