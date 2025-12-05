import { Expense } from '../models/Expense.js';
import { Planner } from '../models/Planner.js';
import { Category } from '../models/Category.js';
import { User } from '../models/User.js';

const sampleExpenses = [
  // Food & Dining expenses
  { description: 'Lunch at Italian Restaurant', amount: 45.50, categoryName: 'Food & Dining' },
  { description: 'Grocery shopping', amount: 127.89, categoryName: 'Food & Dining' },
  { description: 'Coffee and pastry', amount: 12.75, categoryName: 'Food & Dining' },
  { description: 'Pizza delivery', amount: 28.00, categoryName: 'Food & Dining' },
  
  // Transportation expenses
  { description: 'Gas station fill-up', amount: 65.20, categoryName: 'Transportation' },
  { description: 'Uber ride to airport', amount: 34.50, categoryName: 'Transportation' },
  { description: 'Public transport monthly pass', amount: 120.00, categoryName: 'Transportation' },
  
  // Shopping expenses
  { description: 'New running shoes', amount: 89.99, categoryName: 'Shopping' },
  { description: 'Work shirt and tie', amount: 156.00, categoryName: 'Shopping' },
  { description: 'Phone case and accessories', amount: 45.99, categoryName: 'Shopping' },
  
  // Entertainment expenses
  { description: 'Movie tickets for two', amount: 24.00, categoryName: 'Entertainment' },
  { description: 'Netflix subscription', amount: 15.99, categoryName: 'Entertainment' },
  { description: 'Concert tickets', amount: 85.00, categoryName: 'Entertainment' },
  
  // Healthcare expenses
  { description: 'Dental cleaning', amount: 125.00, categoryName: 'Healthcare' },
  { description: 'Prescription medication', amount: 35.50, categoryName: 'Healthcare' },
  
  // Bills & Utilities
  { description: 'Electricity bill', amount: 89.45, categoryName: 'Bills & Utilities' },
  { description: 'Internet service', amount: 79.99, categoryName: 'Bills & Utilities' },
  { description: 'Mobile phone bill', amount: 65.00, categoryName: 'Bills & Utilities' },
  
  // Personal Care
  { description: 'Haircut and styling', amount: 45.00, categoryName: 'Personal Care' },
  { description: 'Skincare products', amount: 67.50, categoryName: 'Personal Care' },
  
  // Home & Garden
  { description: 'Kitchen utensils', amount: 34.99, categoryName: 'Home & Garden' },
  { description: 'Plants for balcony', amount: 28.75, categoryName: 'Home & Garden' },
  
  // Fitness & Sports
  { description: 'Gym membership', amount: 49.99, categoryName: 'Fitness & Sports' },
  { description: 'Yoga class package', amount: 120.00, categoryName: 'Fitness & Sports' },
  
  // Travel
  { description: 'Weekend hotel booking', amount: 189.00, categoryName: 'Travel' },
  { description: 'Flight tickets', amount: 345.00, categoryName: 'Travel' },
  
  // Other
  { description: 'Gift for birthday party', amount: 55.00, categoryName: 'Gifts & Donations' },
  { description: 'Office supplies', amount: 23.45, categoryName: 'Business Expenses' },
  { description: 'Car insurance payment', amount: 145.00, categoryName: 'Insurance' },
  { description: 'Miscellaneous expense', amount: 15.30, categoryName: 'Other' }
];

// Generate random dates within the last 30 days
const getRandomDate = () => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
  const randomTime = thirtyDaysAgo.getTime() + Math.random() * (now.getTime() - thirtyDaysAgo.getTime());
  return new Date(randomTime);
};

export async function seedSampleExpenses() {
  try {
    console.log('🌱 Seeding sample expenses...');
    
    // Check if expenses already exist
    const existingCount = await Expense.countDocuments();
    
    if (existingCount > 10) {
      console.log(`✅ Sample expenses already exist (${existingCount} found)`);
      return;
    }

    // Get all users, planners, and categories
    const [users, planners, categories] = await Promise.all([
      User.find().limit(3),
      Planner.find().limit(5),
      Category.find({ isGlobal: true })
    ]);

    if (users.length === 0 || planners.length === 0 || categories.length === 0) {
      console.log('⚠️  Missing required data (users, planners, or categories) for seeding expenses');
      return;
    }

    // Create a category mapping
    const categoryMap = new Map();
    categories.forEach(cat => {
      categoryMap.set(cat.name, cat._id);
    });

    const expensesToCreate: any[] = [];

    // Create expenses for each planner
    for (const planner of planners) {
      // Add 6-8 random expenses per planner
      const expenseCount = Math.floor(Math.random() * 3) + 6; // 6-8 expenses
      
      for (let i = 0; i < expenseCount; i++) {
        const sampleExpense = sampleExpenses[Math.floor(Math.random() * sampleExpenses.length)];
        const categoryId = categoryMap.get(sampleExpense.categoryName);
        
        if (categoryId) {
          expensesToCreate.push({
            userId: planner.userId,
            plannerId: planner._id,
            categoryId: categoryId,
            amount: sampleExpense.amount,
            description: sampleExpense.description,
            date: getRandomDate(),
            currency: planner.currency || { code: 'USD', symbol: '$', name: 'US Dollar' },
            tags: []
          });
        }
      }
    }

    // Insert sample expenses
    const createdExpenses = await Expense.insertMany(expensesToCreate);
    console.log(`✅ Successfully created ${createdExpenses.length} sample expenses across ${planners.length} planners`);
    
    return createdExpenses;
  } catch (error) {
    console.error('❌ Error seeding sample expenses:', error);
    throw error;
  }
}

export { sampleExpenses };
