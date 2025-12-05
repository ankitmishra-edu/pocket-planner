import express from 'express';
import { getPlannners, createPlanner, updatePlanner, deletePlanner, getPlanner } from '../controllers/plannerController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(authenticateToken);

router.get('/', getPlannners);
router.post('/', createPlanner);
router.get('/:id', getPlanner);
router.put('/:id', updatePlanner);
router.delete('/:id', deletePlanner);

export default router;
