import { Request, Response } from 'express';
import { Category } from '../models/index.js';
import { AuthRequest } from '../middleware/auth.js';

export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    
    // Get both user-specific categories and global categories
    const [userCategories, globalCategories] = await Promise.all([
      Category.find({ userId, isGlobal: { $ne: true } }),
      Category.find({ isGlobal: true })
    ]);
    
    // Combine and return all categories
    const allCategories = [...globalCategories, ...userCategories];
    res.json(allCategories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, color, icon, description, organizationId } = req.body;
    const userId = req.user?.id;

    if (!name || !color) {
      res.status(400).json({ error: 'Name and color are required' });
      return;
    }

    // Check if this is an organization-specific category
    const categoryData: any = {
      name,
      color,
      icon,
      description,
      isDefault: false,
      isGlobal: false
    };

    if (organizationId) {
      categoryData.organizationId = organizationId;
    } else {
      categoryData.userId = userId;
    }

    const category = new Category(categoryData);
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
