import express from 'express';
import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  createOrganization,
  getOrganization,
  updateOrganization,
  getOrganizationMembers,
  inviteUser,
  updateUserRole,
  removeUser
} from '../controllers/organizationController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Organization management
router.post('/', createOrganization);
router.get('/', getOrganization);
router.put('/', updateOrganization);

// Member management
router.get('/members', getOrganizationMembers);
router.post('/invite', inviteUser);
router.put('/members/:targetUserId/role', updateUserRole);
router.delete('/members/:targetUserId', removeUser);

export default router;
