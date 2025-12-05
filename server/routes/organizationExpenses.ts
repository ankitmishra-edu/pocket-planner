import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  createOrganizationExpense,
  getOrganizationExpenses,
  updateExpenseStatus,
  submitExpense,
  getExpenseAnalytics,
  exportExpenses,
  upload
} from '../controllers/expenseController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Organization expense management
router.post('/', upload.array('documents', 5), createOrganizationExpense);
router.get('/', getOrganizationExpenses);
router.get('/analytics', getExpenseAnalytics);
router.get('/export', exportExpenses);

// Expense workflow
router.put('/:expenseId/submit', submitExpense);
router.put('/:expenseId/status', updateExpenseStatus);

export default router;
