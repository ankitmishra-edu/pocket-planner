import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  createCreditCard,
  getCreditCards,
  updateCreditCard,
  setDefaultCreditCard,
  deleteCreditCard
} from '../controllers/creditCardController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Credit card management
router.post('/', createCreditCard);
router.get('/', getCreditCards);
router.put('/:cardId', updateCreditCard);
router.put('/:cardId/default', setDefaultCreditCard);
router.delete('/:cardId', deleteCreditCard);

export default router;
