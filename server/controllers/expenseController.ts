import { Request, Response } from 'express';
import { Expense, Planner, CreditCard, Organization, User } from '../models/index.js';
import { AuthRequest } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import mongoose from 'mongoose';

export const getExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { 
      page = 1, 
      limit = 50, 
      category, 
      plannerId, 
      startDate, 
      endDate,
      search
    } = req.query;

    const filter: any = { userId };

    // Add filters
    if (category) filter.category = category;
    if (plannerId) filter.plannerId = plannerId;
    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // Date range filter
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate as string);
      if (endDate) filter.date.$lte = new Date(endDate as string);
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const [expensesData, total] = await Promise.all([
      Expense.find(filter)
        .populate('plannerId', 'name')
        .sort({ date: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Expense.countDocuments(filter)
    ]);

    // Transform _id to id for frontend compatibility
    const expenses = expensesData.map(expense => {
      const expenseObj = expense.toObject() as any;
      return {
        ...expenseObj,
        id: expenseObj._id.toString()
      };
    });

    res.json({
      expenses,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const createExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { plannerId, amount, description, category, date, currency, tags, notes } = req.body;

    if (!plannerId || !amount || !description || !category || !date || !currency) {
      res.status(400).json({ error: 'Planner, amount, description, category, date, and currency are required' });
      return;
    }

    if (amount <= 0) {
      res.status(400).json({ error: 'Amount must be positive' });
      return;
    }

    // Verify planner exists and belongs to user
    const planner = await Planner.findOne({ _id: plannerId, userId, isActive: true });
    if (!planner) {
      res.status(404).json({ error: 'Planner not found' });
      return;
    }

    const expense = new Expense({
      userId,
      plannerId,
      amount,
      description,
      category,
      date: new Date(date),
      currency,
      tags: tags || [],
      notes
    });

    await expense.save();
    await expense.populate('plannerId', 'name');

    res.status(201).json({
      message: 'Expense created successfully',
      expense
    });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { plannerId, amount, description, category, date, currency, tags, notes } = req.body;

    const expense = await Expense.findOne({ _id: id, userId });
    if (!expense) {
      res.status(404).json({ error: 'Expense not found' });
      return;
    }

    if (amount !== undefined && amount <= 0) {
      res.status(400).json({ error: 'Amount must be positive' });
      return;
    }

    // Verify planner if provided
    if (plannerId) {
      const planner = await Planner.findOne({ _id: plannerId, userId, isActive: true });
      if (!planner) {
        res.status(404).json({ error: 'Planner not found' });
        return;
      }
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      id,
      {
        ...(plannerId !== undefined && { plannerId }),
        ...(amount !== undefined && { amount }),
        ...(description !== undefined && { description }),
        ...(category !== undefined && { category }),
        ...(date !== undefined && { date: new Date(date) }),
        ...(currency !== undefined && { currency }),
        ...(tags !== undefined && { tags }),
        ...(notes !== undefined && { notes })
      },
      { new: true }
    ).populate('plannerId', 'name');

    res.json({
      message: 'Expense updated successfully',
      expense: updatedExpense
    });
  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    const expense = await Expense.findOne({ _id: id, userId });
    if (!expense) {
      res.status(404).json({ error: 'Expense not found' });
      return;
    }

    await Expense.findByIdAndDelete(id);

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getExpenseStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { startDate, endDate } = req.query;

    const filter: any = { userId };
    
    // Date range filter
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate as string);
      if (endDate) filter.date.$lte = new Date(endDate as string);
    }

    const [stats] = await Expense.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalCount: { $sum: 1 },
          avgAmount: { $avg: '$amount' },
          categoryBreakdown: {
            $push: {
              category: '$category',
              amount: '$amount'
            }
          }
        }
      }
    ]);

    // Category breakdown
    const categoryStats: Record<string, number> = {};
    if (stats?.categoryBreakdown) {
      stats.categoryBreakdown.forEach((item: any) => {
        categoryStats[item.category] = (categoryStats[item.category] || 0) + item.amount;
      });
    }

    res.json({
      stats: {
        totalAmount: stats?.totalAmount || 0,
        totalCount: stats?.totalCount || 0,
        avgAmount: stats?.avgAmount || 0,
        categoryBreakdown: categoryStats
      }
    });
  } catch (error) {
    console.error('Get expense stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// ========== ORGANIZATION EXPENSE MANAGEMENT ==========

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/expenses';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  // Accept images and PDFs
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only images and PDF files are allowed!'), false);
  }
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Create a new organization expense
export const createOrganizationExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const {
      title,
      description,
      amount,
      currency,
      organizationCategory,
      subcategory,
      expenseDate,
      creditCardId,
      location,
      vendor,
      customFields,
      notes,
      tags
    } = req.body;

    // Get user's organization
    const user = await User.findById(userId).populate('organizationId');
    if (!user || !user.organizationId) {
      res.status(403).json({ error: 'User not associated with any organization' });
      return;
    }

    const organizationId = user.organizationId;

    // Validate credit card if provided
    let creditCardInfo: any = undefined;
    if (creditCardId) {
      const creditCard = await CreditCard.findOne({
        _id: creditCardId,
        $or: [
          { organizationId: organizationId },
          { userId: userId }
        ],
        isActive: true
      });

      if (!creditCard) {
        res.status(400).json({ error: 'Invalid credit card selected' });
        return;
      }

      creditCardInfo = {
        cardId: creditCard._id,
        lastFourDigits: creditCard.lastFourDigits,
        cardType: creditCard.cardType
      };
    }

    // Process uploaded files
    const documents = req.files ? (req.files as Express.Multer.File[]).map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      uploadDate: new Date(),
      path: file.path
    })) : [];

    // Create expense
    const expense = new Expense({
      userId,
      organizationId,
      title,
      description,
      amount: parseFloat(amount),
      currency: {
        code: currency?.code || 'USD',
        name: currency?.name || 'US Dollar',
        symbol: currency?.symbol || '$'
      },
      category: 'organization', // Generic category for organization expenses
      organizationCategory,
      subcategory,
      date: expenseDate || new Date(),
      expenseDate: expenseDate || new Date(),
      expenseType: 'organization',
      status: 'draft',
      creditCard: creditCardInfo,
      documents,
      location,
      vendor,
      customFields: new Map(Object.entries(customFields || {})),
      notes,
      tags: tags || [],
      submissionDate: new Date()
    });

    await expense.save();

    // Populate references before sending response
    await expense.populate('userId', 'username email');
    await expense.populate('organizationId', 'name');

    res.status(201).json({
      message: 'Organization expense created successfully',
      expense
    });

  } catch (error) {
    console.error('Error creating organization expense:', error);
    res.status(500).json({ error: 'Failed to create organization expense' });
  }
};

// Get organization expenses
export const getOrganizationExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    // Get user's organization
    const user = await User.findById(userId).populate('organizationId');
    if (!user || !user.organizationId) {
      res.status(403).json({ error: 'User not associated with any organization' });
      return;
    }

    const organizationId = user.organizationId._id;

    // Query parameters
    const {
      page = 1,
      limit = 10,
      status,
      category,
      startDate,
      endDate,
      userId: filterUserId,
      sortBy = 'submissionDate',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter: any = {
      organizationId,
      expenseType: 'organization'
    };

    if (status) filter.status = status;
    if (category) filter.organizationCategory = category;
    if (filterUserId) filter.userId = filterUserId;

    if (startDate || endDate) {
      filter.expenseDate = {};
      if (startDate) filter.expenseDate.$gte = new Date(startDate as string);
      if (endDate) filter.expenseDate.$lte = new Date(endDate as string);
    }

    // Build sort
    const sort: any = {};
    sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const [expenses, total] = await Promise.all([
      Expense.find(filter)
        .populate('userId', 'username email')
        .populate('creditCard.cardId', 'cardNickname lastFourDigits cardType')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit as string)),
      Expense.countDocuments(filter)
    ]);

    res.json({
      expenses,
      pagination: {
        current: parseInt(page as string),
        pages: Math.ceil(total / parseInt(limit as string)),
        total,
        limit: parseInt(limit as string)
      }
    });

  } catch (error) {
    console.error('Error fetching organization expenses:', error);
    res.status(500).json({ error: 'Failed to fetch organization expenses' });
  }
};

// Update expense status (approve/reject)
export const updateExpenseStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { expenseId } = req.params;
    const { status, comment } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    // Get user and check permissions
    const user = await User.findById(userId).populate('organizationId');
    if (!user || !user.organizationId) {
      res.status(403).json({ error: 'User not associated with any organization' });
      return;
    }

    // Check if user has permission to approve expenses (admin/owner)
    if (!['owner', 'admin', 'manager'].includes(user.role || '')) {
      res.status(403).json({ error: 'Insufficient permissions to update expense status' });
      return;
    }

    const expense = await Expense.findOne({
      _id: expenseId,
      organizationId: user.organizationId._id
    });

    if (!expense) {
      res.status(404).json({ error: 'Expense not found' });
      return;
    }

    // Update status
    expense.status = status;
    
    // Add to approval history
    expense.approvalHistory = expense.approvalHistory || [];
    expense.approvalHistory.push({
      action: status,
      userId: new mongoose.Types.ObjectId(userId),
      date: new Date(),
      comment
    });

    await expense.save();
    await expense.populate('userId', 'username email');

    res.json({
      message: `Expense ${status} successfully`,
      expense
    });

  } catch (error) {
    console.error('Error updating expense status:', error);
    res.status(500).json({ error: 'Failed to update expense status' });
  }
};

// Submit expense for approval
export const submitExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { expenseId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const expense = await Expense.findOne({
      _id: expenseId,
      userId: userId,
      status: 'draft'
    });

    if (!expense) {
      res.status(404).json({ error: 'Expense not found or already submitted' });
      return;
    }

    expense.status = 'submitted';
    expense.submissionDate = new Date();
    
    // Add to approval history
    expense.approvalHistory = expense.approvalHistory || [];
    expense.approvalHistory.push({
      action: 'submitted',
      userId: new mongoose.Types.ObjectId(userId),
      date: new Date()
    });

    await expense.save();

    res.json({
      message: 'Expense submitted for approval',
      expense
    });

  } catch (error) {
    console.error('Error submitting expense:', error);
    res.status(500).json({ error: 'Failed to submit expense' });
  }
};

// Get expense analytics
export const getExpenseAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const user = await User.findById(userId).populate('organizationId');
    if (!user || !user.organizationId) {
      res.status(403).json({ error: 'User not associated with any organization' });
      return;
    }

    const organizationId = user.organizationId._id;
    const { startDate, endDate } = req.query;

    // Build date filter
    const dateFilter: any = { organizationId, expenseType: 'organization' };
    if (startDate || endDate) {
      dateFilter.expenseDate = {};
      if (startDate) dateFilter.expenseDate.$gte = new Date(startDate as string);
      if (endDate) dateFilter.expenseDate.$lte = new Date(endDate as string);
    }

    // Get analytics data
    const [
      totalExpenses,
      expensesByCategory,
      expensesByStatus,
      expensesByUser,
      monthlyTrends
    ] = await Promise.all([
      // Total expenses
      Expense.aggregate([
        { $match: dateFilter },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),

      // Expenses by category
      Expense.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$organizationCategory', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } }
      ]),

      // Expenses by status
      Expense.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),

      // Expenses by user
      Expense.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$userId', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $project: { username: '$user.username', email: '$user.email', total: 1, count: 1 } },
        { $sort: { total: -1 } }
      ]),

      // Monthly trends
      Expense.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: {
              year: { $year: '$expenseDate' },
              month: { $month: '$expenseDate' }
            },
            total: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ])
    ]);

    res.json({
      summary: {
        totalAmount: totalExpenses[0]?.total || 0,
        totalCount: totalExpenses[0]?.count || 0
      },
      byCategory: expensesByCategory,
      byStatus: expensesByStatus,
      byUser: expensesByUser,
      monthlyTrends
    });

  } catch (error) {
    console.error('Error fetching expense analytics:', error);
    res.status(500).json({ error: 'Failed to fetch expense analytics' });
  }
};

// Export expenses to Excel/CSV
export const exportExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const user = await User.findById(userId).populate('organizationId');
    if (!user || !user.organizationId) {
      res.status(403).json({ error: 'User not associated with any organization' });
      return;
    }

    const { format = 'csv', ...filters } = req.query;
    const organizationId = user.organizationId._id;

    // Build filter
    const filter: any = {
      organizationId,
      expenseType: 'organization'
    };

    if (filters.status) filter.status = filters.status;
    if (filters.category) filter.organizationCategory = filters.category;
    if (filters.startDate || filters.endDate) {
      filter.expenseDate = {};
      if (filters.startDate) filter.expenseDate.$gte = new Date(filters.startDate as string);
      if (filters.endDate) filter.expenseDate.$lte = new Date(filters.endDate as string);
    }

    // Get expenses
    const expenses = await Expense.find(filter)
      .populate('userId', 'username email')
      .sort({ submissionDate: -1 });

    // Mark as exported
    const batchId = `batch_${Date.now()}`;
    await Expense.updateMany(
      { _id: { $in: expenses.map(e => e._id) } },
      {
        'accountingData.exportedAt': new Date(),
        'accountingData.exportFormat': format,
        'accountingData.batchId': batchId
      }
    );

    res.json({
      message: 'Expenses marked for export',
      batchId,
      count: expenses.length,
      expenses: expenses.map(expense => ({
        id: expense._id,
        title: expense.title,
        amount: expense.amount,
        currency: expense.currency.code,
        category: expense.organizationCategory,
        status: expense.status,
        expenseDate: expense.expenseDate,
        submissionDate: expense.submissionDate,
        user: expense.userId,
        vendor: expense.vendor?.name,
        location: expense.location
      }))
    });

  } catch (error) {
    console.error('Error exporting expenses:', error);
    res.status(500).json({ error: 'Failed to export expenses' });
  }
};
