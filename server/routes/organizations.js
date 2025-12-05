import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { requireSuperAdmin, requireAdmin, requireOrganizationAccess } from '../middleware/roles.js';
import {
  getAllOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization
} from '../controllers/organizationController.js';

const router = express.Router();

// All routes are protected
router.use(authenticateToken);

// SuperAdmin only routes
router.get('/', requireSuperAdmin, getAllOrganizations);
router.delete('/:organizationId', requireSuperAdmin, deleteOrganization);

// Organization-specific routes
router.get('/:organizationId', requireOrganizationAccess, getOrganizationById);
router.put('/:organizationId', requireAdmin, requireOrganizationAccess, updateOrganization);

export default router;
