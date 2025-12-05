import bcrypt from 'bcryptjs';
import { User, Category, Planner } from './models/index.js';

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', color: '#EF4444' },
  { name: 'Transportation', color: '#3B82F6' },
  { name: 'Shopping', color: '#8B5CF6' },
  { name: 'Entertainment', color: '#06B6D4' },
  { name: 'Bills', color: '#F59E0B' },
  { name: 'Healthcare', color: '#10B981' },
  { name: 'Education', color: '#F97316' },
  { name: 'Groceries', color: '#84CC16' },
];

export async function seedDefaultUsers() {
  const count = await User.countDocuments();
  if (count > 0) {
    console.log('✅ Users already exist, checking for planners...');
    
    // Still seed planners for existing demo user if none exist
    const demoUser = await User.findOne({ username: 'demo' });
    if (demoUser) {
      const plannerCount = await Planner.countDocuments({ userId: demoUser._id });
      if (plannerCount === 0) {
        await seedPlannersForUser(demoUser._id);
      }
    }
    return;
  }

  const saltRounds = 12;
  const demoPassword = await bcrypt.hash('demo123', saltRounds);
  const adminPassword = await bcrypt.hash('admin123', saltRounds);

  const users = await User.insertMany([
    {
      username: 'demo',
      email: 'demo@example.com',
      password: demoPassword,
      firstName: 'Demo',
      lastName: 'User',
    },
    {
      username: 'admin',
      email: 'admin@example.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
    },
  ]);

  for (const user of users) {
    const categories = DEFAULT_CATEGORIES.map((cat) => ({
      ...cat,
      userId: user._id,
      isDefault: true,
    }));
    await Category.insertMany(categories);
    
    // Seed planners for demo user
    if (user.username === 'demo') {
      await seedPlannersForUser(user._id);
    }
  }

  console.log('🌱 Seeded default users: demo/demo123 and admin/admin123');
}

async function seedPlannersForUser(userId: any) {
  const samplePlanners = [
    {
      userId: userId,
      name: 'Monthly Salary',
      description: 'Primary income from job',
      amount: 5000,
      frequency: 'monthly',
      startDate: new Date('2025-01-01'),
      endDate: null,
      currency: {
        code: 'USD',
        name: 'US Dollar',
        symbol: '$'
      }
    },
    {
      userId: userId,
      name: 'Freelance Work',
      description: 'Additional income from freelance projects',
      amount: 1200,
      frequency: 'monthly',
      startDate: new Date('2025-01-01'),
      endDate: null,
      currency: {
        code: 'USD',
        name: 'US Dollar',
        symbol: '$'
      }
    },
    {
      userId: userId,
      name: 'Investment Returns',
      description: 'Quarterly dividends and returns',
      amount: 800,
      frequency: 'quarterly',
      startDate: new Date('2025-01-01'),
      endDate: null,
      currency: {
        code: 'USD',
        name: 'US Dollar',
        symbol: '$'
      }
    }
  ];

  await Planner.insertMany(samplePlanners);
  console.log('✅ Sample planners created for user');
}
