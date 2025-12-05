import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from './models/User.js';
import { Organization } from './models/Organization.js';
import { UserRole, setupRolePermissions } from './utils/roles.js';
import connectDB from './database.js';

// Load environment variables
dotenv.config();

// Function to seed the database
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    
    console.log('Connected to MongoDB for seeding');

    // Clear existing users (you might want to keep some existing data in a real app)
    await User.deleteMany({});
    
    console.log('Cleared existing users');

    // Hash password once for reuse
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Clear existing organizations
    await Organization.deleteMany({});
    console.log('Cleared existing organizations');

    // Create temporary IDs for the organizations
    const techCorpId = new mongoose.Types.ObjectId();
    const ecoSolutionsId = new mongoose.Types.ObjectId();
    
    // Create base user template
    const baseUser = {
      password: hashedPassword,
      preferredCurrency: 'USD',
      invitationStatus: 'active' as const,
      joinedAt: new Date(),
      isActive: true,
      settings: getDefaultSettings()
    };

    // Create users with correct roles and permissions
    const superAdmin = new User({
      ...baseUser,
      username: 'superadmin',
      email: 'superadmin@example.com',
      firstName: 'Super',
      lastName: 'Admin',
      organizationId: techCorpId,
      userType: 'organization_member',
      role: UserRole.SuperAdmin
    });

    setupRolePermissions(superAdmin, UserRole.SuperAdmin);

    const techAdmin = new User({
      ...baseUser,
      username: 'techadmin',
      email: 'techadmin@example.com',
      firstName: 'Tech',
      lastName: 'Admin',
      organizationId: techCorpId,
      userType: 'organization_member',
      role: UserRole.Admin
    });

    setupRolePermissions(techAdmin, UserRole.Admin);

    const techMember = new User({
      ...baseUser,
      username: 'techmember',
      email: 'techmember@example.com',
      firstName: 'Tech',
      lastName: 'Member',
      organizationId: techCorpId,
      userType: 'organization_member',
      role: UserRole.Member
    });

    setupRolePermissions(techMember, UserRole.Member);

    const ecoAdmin = new User({
      ...baseUser,
      username: 'ecoadmin',
      email: 'ecoadmin@example.com',
      firstName: 'Eco',
      lastName: 'Admin',
      organizationId: ecoSolutionsId,
      userType: 'organization_member',
      role: UserRole.Admin
    });

    setupRolePermissions(ecoAdmin, UserRole.Admin);

    const ecoMember = new User({
      ...baseUser,
      username: 'ecomember',
      email: 'ecomember@example.com',
      firstName: 'Eco',
      lastName: 'Member',
      organizationId: ecoSolutionsId,
      userType: 'organization_member',
      role: UserRole.Member
    });

    setupRolePermissions(ecoMember, UserRole.Member);

    // Save all users
    const savedUsers = await Promise.all([
      superAdmin.save(),
      techAdmin.save(),
      techMember.save(),
      ecoAdmin.save(),
      ecoMember.save()
    ]);
    
    // Create organizations with proper owner IDs
    const techCorp = new Organization({
      name: 'Tech Corporation',
      description: 'A leading technology company',
      industry: 'Information Technology',
      size: 'medium',
      website: 'https://techcorp.example.com',
      address: {
        city: 'San Francisco',
        state: 'CA',
        country: 'USA'
      },
      contactInfo: {
        email: 'contact@techcorp.example.com',
        phone: '+1-555-123-4567'
      },
      settings: {
        defaultCurrency: 'USD',
        timezone: 'America/Los_Angeles',
        fiscalYearStart: 1, // January
        features: {
          multiCurrency: true,
          advancedReporting: true,
          integrations: true,
          customCategories: true
        }
      },
      subscription: {
        plan: 'enterprise',
        status: 'active',
        startDate: new Date(),
        userLimit: 100
      },
      ownerId: superAdmin._id as unknown as mongoose.Types.ObjectId,
      _id: techCorpId,
      isActive: true
    });

    const ecoSolutions = new Organization({
      name: 'Eco Solutions',
      description: 'Environmental consulting firm',
      industry: 'Environmental Services',
      size: 'small',
      website: 'https://ecosolutions.example.com',
      address: {
        city: 'Portland',
        state: 'OR',
        country: 'USA'
      },
      contactInfo: {
        email: 'info@ecosolutions.example.com',
        phone: '+1-555-987-6543'
      },
      settings: {
        defaultCurrency: 'USD',
        timezone: 'America/Los_Angeles',
        fiscalYearStart: 1, // January
        features: {
          multiCurrency: true,
          advancedReporting: true,
          integrations: false,
          customCategories: true
        }
      },
      subscription: {
        plan: 'pro',
        status: 'active',
        startDate: new Date(),
        userLimit: 25
      },
      ownerId: ecoAdmin._id as unknown as mongoose.Types.ObjectId,
      _id: ecoSolutionsId,
      isActive: true
    });
    
    // Save organizations
    await Promise.all([
      techCorp.save(),
      ecoSolutions.save()
    ]);
    
    console.log(`Created 2 organizations`);
    
    console.log(`Created ${savedUsers.length} users`);
    console.log('Database seeded successfully!');
    
    // Print login information for easy testing
    console.log('\nUse the following credentials to login:');
    savedUsers.forEach(user => {
      console.log(`- ${user.role}: ${user.username} / password123`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Helper function to create default user settings
function getDefaultSettings() {
  return {
    notifications: {
      email: true,
      push: true,
      reminders: true,
      overBudget: true,
      monthlyReport: true
    },
    privacy: {
      dataCollection: true,
      analytics: true
    },
    security: {
      twoFactorEnabled: false
    }
  };
}

// Run the seeding function
seedDatabase();
