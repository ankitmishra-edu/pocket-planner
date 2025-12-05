import { Request, Response } from 'express';
import { Planner } from '../models/index.js';
import { AuthRequest } from '../middleware/auth.js';

export const getPlannners = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    console.log('🔍 Planners request - User ID:', userId);
    
    const planners = await Planner.find({ userId, isActive: true }).sort({ createdAt: -1 });
    console.log('📊 Found planners:', planners.length);
    
    // Transform _id to id for frontend compatibility
    const transformedPlanners = planners.map(planner => {
      const plannerObj = planner.toObject();
      return {
        ...plannerObj,
        id: (plannerObj._id as any).toString(),
      };
    });
    
    res.json({ planners: transformedPlanners });
  } catch (error) {
    console.error('Get planners error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const createPlanner = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { name, description, amount, frequency, startDate, endDate, currency } = req.body;

    if (!name || !amount || !frequency || !startDate || !currency) {
      res.status(400).json({ error: 'Name, amount, frequency, start date, and currency are required' });
      return;
    }

    if (amount < 0) {
      res.status(400).json({ error: 'Amount must be positive' });
      return;
    }

    if (!['weekly', 'monthly', 'quarterly', 'annually'].includes(frequency)) {
      res.status(400).json({ error: 'Invalid frequency' });
      return;
    }

    // Handle currency format - convert string to object if needed
    let currencyObj = currency;
    if (typeof currency === 'string') {
      // Default currency mappings
      const currencyMap: { [key: string]: { code: string, name: string, symbol: string } } = {
        'USD': { code: 'USD', name: 'US Dollar', symbol: '$' },
        'EUR': { code: 'EUR', name: 'Euro', symbol: '€' },
        'GBP': { code: 'GBP', name: 'British Pound', symbol: '£' },
        'JPY': { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
        'CAD': { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
        'AUD': { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
        'INR': { code: 'INR', name: 'Indian Rupee', symbol: '₹' }
      };
      currencyObj = currencyMap[currency] || { code: currency, name: currency, symbol: currency };
    }

    const planner = new Planner({
      userId,
      name,
      description,
      amount,
      frequency,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      currency: currencyObj
    });

    await planner.save();

    res.status(201).json({
      message: 'Planner created successfully',
      planner
    });
  } catch (error) {
    console.error('Create planner error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updatePlanner = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { name, description, amount, frequency, startDate, endDate, currency } = req.body;

    const planner = await Planner.findOne({ _id: id, userId });
    if (!planner) {
      res.status(404).json({ error: 'Planner not found' });
      return;
    }

    if (amount !== undefined && amount < 0) {
      res.status(400).json({ error: 'Amount must be positive' });
      return;
    }

    if (frequency && !['weekly', 'monthly', 'quarterly', 'annually'].includes(frequency)) {
      res.status(400).json({ error: 'Invalid frequency' });
      return;
    }

    const updatedPlanner = await Planner.findByIdAndUpdate(
      id,
      {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(amount !== undefined && { amount }),
        ...(frequency !== undefined && { frequency }),
        ...(startDate !== undefined && { startDate: new Date(startDate) }),
        ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
        ...(currency !== undefined && { currency })
      },
      { new: true }
    );

    res.json({
      message: 'Planner updated successfully',
      planner: updatedPlanner
    });
  } catch (error) {
    console.error('Update planner error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deletePlanner = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    const planner = await Planner.findOne({ _id: id, userId });
    if (!planner) {
      res.status(404).json({ error: 'Planner not found' });
      return;
    }

    // Soft delete by setting isActive to false
    await Planner.findByIdAndUpdate(id, { isActive: false });

    res.json({ message: 'Planner deleted successfully' });
  } catch (error) {
    console.error('Delete planner error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getPlanner = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    const planner = await Planner.findOne({ _id: id, userId, isActive: true });
    if (!planner) {
      res.status(404).json({ error: 'Planner not found' });
      return;
    }

    res.json({ planner });
  } catch (error) {
    console.error('Get planner error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
