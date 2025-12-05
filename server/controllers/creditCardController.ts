import { Request, Response } from 'express';
import { CreditCard, User } from '../models/index.js';
import { AuthRequest } from '../middleware/auth.js';
import mongoose from 'mongoose';

// Create a new credit card
export const createCreditCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const {
      cardholderName,
      lastFourDigits,
      cardType,
      bankName,
      cardNickname,
      expiryMonth,
      expiryYear,
      ownerType,
      monthlyLimit,
      dailyLimit,
      allowedCategories
    } = req.body;

    // Get user and organization info
    const user = await User.findById(userId).populate('organizationId');
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Validate owner type and permissions
    if (ownerType === 'organization') {
      if (!user.organizationId) {
        res.status(403).json({ error: 'User not associated with any organization' });
        return;
      }
      // Check if user has permission to add organization cards
      if (!['owner', 'admin'].includes(user.role || '')) {
        res.status(403).json({ error: 'Insufficient permissions to add organization credit cards' });
        return;
      }
    }

    // Create credit card
    const creditCard = new CreditCard({
      cardholderName,
      lastFourDigits,
      cardType: cardType.toLowerCase(),
      bankName,
      cardNickname,
      expiryMonth: parseInt(expiryMonth),
      expiryYear: parseInt(expiryYear),
      ownerType,
      monthlyLimit: monthlyLimit ? parseFloat(monthlyLimit) : undefined,
      dailyLimit: dailyLimit ? parseFloat(dailyLimit) : undefined,
      allowedCategories: allowedCategories || [],
      userId: ownerType === 'user' ? new mongoose.Types.ObjectId(userId) : undefined,
      organizationId: ownerType === 'organization' && user.organizationId ? user.organizationId._id : undefined,
      isActive: true,
      isDefault: false
    });

    await creditCard.save();

    res.status(201).json({
      message: 'Credit card added successfully',
      creditCard
    });

  } catch (error) {
    console.error('Error creating credit card:', error);
    res.status(500).json({ error: 'Failed to create credit card' });
  }
};

// Get credit cards
export const getCreditCards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const { ownerType } = req.query;
    const user = await User.findById(userId).populate('organizationId');
    
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    let filter: any = { isActive: true };

    if (ownerType === 'organization') {
      if (!user.organizationId) {
        res.status(403).json({ error: 'User not associated with any organization' });
        return;
      }
      filter.organizationId = user.organizationId._id;
      filter.ownerType = 'organization';
    } else if (ownerType === 'user') {
      filter.userId = new mongoose.Types.ObjectId(userId);
      filter.ownerType = 'user';
    } else {
      // Get both user and organization cards
      filter.$or = [
        { userId: new mongoose.Types.ObjectId(userId), ownerType: 'user' },
        ...(user.organizationId ? [{ organizationId: user.organizationId._id, ownerType: 'organization' }] : [])
      ];
    }

    const creditCards = await CreditCard.find(filter)
      .populate('userId', 'username email')
      .populate('organizationId', 'name')
      .sort({ isDefault: -1, createdAt: -1 });

    res.json({
      creditCards
    });

  } catch (error) {
    console.error('Error fetching credit cards:', error);
    res.status(500).json({ error: 'Failed to fetch credit cards' });
  }
};

// Update credit card
export const updateCreditCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { cardId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const user = await User.findById(userId).populate('organizationId');
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Find the credit card and verify ownership/permissions
    const creditCard = await CreditCard.findById(cardId);
    if (!creditCard) {
      res.status(404).json({ error: 'Credit card not found' });
      return;
    }

    // Check permissions
    if (creditCard.ownerType === 'user' && creditCard.userId?.toString() !== userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    if (creditCard.ownerType === 'organization') {
      if (!user.organizationId || creditCard.organizationId?.toString() !== user.organizationId._id.toString()) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }
      if (!['owner', 'admin'].includes(user.role || '')) {
        res.status(403).json({ error: 'Insufficient permissions' });
        return;
      }
    }

    // Update fields
    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined && key !== '_id' && key !== 'createdAt' && key !== 'updatedAt') {
        (creditCard as any)[key] = updates[key];
      }
    });

    await creditCard.save();

    res.json({
      message: 'Credit card updated successfully',
      creditCard
    });

  } catch (error) {
    console.error('Error updating credit card:', error);
    res.status(500).json({ error: 'Failed to update credit card' });
  }
};

// Set default credit card
export const setDefaultCreditCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { cardId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const user = await User.findById(userId).populate('organizationId');
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const creditCard = await CreditCard.findById(cardId);
    if (!creditCard) {
      res.status(404).json({ error: 'Credit card not found' });
      return;
    }

    // Check permissions
    if (creditCard.ownerType === 'user' && creditCard.userId?.toString() !== userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    if (creditCard.ownerType === 'organization') {
      if (!user.organizationId || creditCard.organizationId?.toString() !== user.organizationId._id.toString()) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }
    }

    creditCard.isDefault = true;
    await creditCard.save(); // Pre-save middleware will handle unsetting other default cards

    res.json({
      message: 'Default credit card set successfully',
      creditCard
    });

  } catch (error) {
    console.error('Error setting default credit card:', error);
    res.status(500).json({ error: 'Failed to set default credit card' });
  }
};

// Delete credit card
export const deleteCreditCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { cardId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const user = await User.findById(userId).populate('organizationId');
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const creditCard = await CreditCard.findById(cardId);
    if (!creditCard) {
      res.status(404).json({ error: 'Credit card not found' });
      return;
    }

    // Check permissions
    if (creditCard.ownerType === 'user' && creditCard.userId?.toString() !== userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    if (creditCard.ownerType === 'organization') {
      if (!user.organizationId || creditCard.organizationId?.toString() !== user.organizationId._id.toString()) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }
      if (!['owner', 'admin'].includes(user.role || '')) {
        res.status(403).json({ error: 'Insufficient permissions' });
        return;
      }
    }

    // Soft delete - mark as inactive
    creditCard.isActive = false;
    creditCard.isDefault = false;
    await creditCard.save();

    res.json({
      message: 'Credit card deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting credit card:', error);
    res.status(500).json({ error: 'Failed to delete credit card' });
  }
};
