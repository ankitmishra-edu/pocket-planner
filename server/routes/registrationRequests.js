import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { requireSuperAdmin, requireAdmin } from '../middleware/roles.js';
import {
  submitOrganizationRequest,
  submitMemberRequest,
  getAllRequests,
  getRequestById,
  processRequest
} from '../controllers/registrationController.js';

const router = express.Router();

// Public routes
router.post('/organization', submitOrganizationRequest);

// Protected routes
router.use(authenticateToken);

// Member addition requires auth
router.post('/member', submitMemberRequest);

// Admin/SuperAdmin routes
router.get('/', requireAdmin, getAllRequests);
router.get('/:requestId', requireAdmin, getRequestById);
router.post('/:requestId/process', requireAdmin, processRequest);

export default router;
