import { Category } from '../models/Category.js';

const defaultCategories = [
  {
    name: 'Food & Dining',
    color: '#FF6B6B',
    icon: 'utensils',
    description: 'Restaurants, groceries, and food delivery',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Transportation',
    color: '#4ECDC4',
    icon: 'car',
    description: 'Gas, parking, public transport, rideshare',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Shopping',
    color: '#45B7D1',
    icon: 'shopping-bag',
    description: 'Clothing, electronics, general shopping',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Entertainment',
    color: '#96CEB4',
    icon: 'film',
    description: 'Movies, concerts, games, streaming services',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Healthcare',
    color: '#FFEAA7',
    icon: 'heart',
    description: 'Medical expenses, pharmacy, insurance',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Education',
    color: '#DDA0DD',
    icon: 'book-open',
    description: 'Books, courses, tuition, school supplies',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Travel',
    color: '#F39C12',
    icon: 'plane',
    description: 'Flights, hotels, vacation expenses',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Bills & Utilities',
    color: '#E74C3C',
    icon: 'zap',
    description: 'Electricity, water, internet, phone bills',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Personal Care',
    color: '#9B59B6',
    icon: 'user',
    description: 'Haircuts, cosmetics, spa, personal items',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Home & Garden',
    color: '#2ECC71',
    icon: 'home',
    description: 'Furniture, appliances, home improvement',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Fitness & Sports',
    color: '#3498DB',
    icon: 'activity',
    description: 'Gym membership, sports equipment, activities',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Insurance',
    color: '#34495E',
    icon: 'shield',
    description: 'Health, auto, life, property insurance',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Gifts & Donations',
    color: '#E91E63',
    icon: 'gift',
    description: 'Presents, charity, donations',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Business Expenses',
    color: '#795548',
    icon: 'briefcase',
    description: 'Office supplies, business meals, equipment',
    isDefault: true,
    isGlobal: true
  },
  {
    name: 'Other',
    color: '#607D8B',
    icon: 'more-horizontal',
    description: 'Miscellaneous expenses',
    isDefault: true,
    isGlobal: true
  }
];

export async function seedDefaultCategories() {
  try {
    console.log('🌱 Seeding default categories...');
    
    // Check if global categories already exist
    const existingCount = await Category.countDocuments({ isGlobal: true });
    
    if (existingCount > 0) {
      console.log(`✅ Default categories already exist (${existingCount} found)`);
      return;
    }

    // Insert default categories
    const categories = await Category.insertMany(defaultCategories);
    console.log(`✅ Successfully created ${categories.length} default categories`);
    
    return categories;
  } catch (error) {
    console.error('❌ Error seeding default categories:', error);
    throw error;
  }
}

export { defaultCategories };
