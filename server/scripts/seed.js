import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { Role } from '../constants/roles.js';
import { getDefaultPermissions } from '../utils/roleUtils.js';

// Load environment variables
dotenv.config();

// Function to seed the database
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('Connected to MongoDB for seeding');

    // Clear existing data
    await Organization.deleteMany({});
    await User.deleteMany({});
    
    console.log('Cleared existing organizations and users');

    // Create organizations
    const organizations = [
      {
        name: 'TechCorp Inc.',
        address: '123 Tech Street, San Francisco, CA',
        phone: '415-555-1234',
        website: 'www.techcorp.com',
        description: 'A leading technology company specializing in software development and digital transformation.'
      },
      {
        name: 'EcoSolutions',
        address: '456 Green Avenue, Portland, OR',
        phone: '503-555-6789',
        website: 'www.ecosolutions.org',
        description: 'Sustainable solutions for environmental challenges.'
      }
    ];
    
    // Insert organizations
    const createdOrgs = await Organization.insertMany(organizations);
    
    console.log(`Created ${createdOrgs.length} organizations`);

    // Hash password once for reuse
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create users array
    const users = [
      {
        name: 'Super Admin',
        email: 'superadmin@example.com',
        password: hashedPassword,
        organizationId: createdOrgs[0]._id,
        role: Role.SuperAdmin,
        permissions: getDefaultPermissions(Role.SuperAdmin)
      },
      {
        name: 'Tech Admin',
        email: 'techadmin@example.com',
        password: hashedPassword,
        organizationId: createdOrgs[0]._id,
        role: Role.Admin,
        permissions: getDefaultPermissions(Role.Admin)
      },
      {
        name: 'Tech Member',
        email: 'techmember@example.com',
        password: hashedPassword,
        organizationId: createdOrgs[0]._id,
        role: Role.Member,
        permissions: getDefaultPermissions(Role.Member)
      },
      {
        name: 'Eco Admin',
        email: 'ecoadmin@example.com',
        password: hashedPassword,
        organizationId: createdOrgs[1]._id,
        role: Role.Admin,
        permissions: getDefaultPermissions(Role.Admin)
      },
      {
        name: 'Eco Member',
        email: 'ecomember@example.com',
        password: hashedPassword,
        organizationId: createdOrgs[1]._id,
        role: Role.Member,
        permissions: getDefaultPermissions(Role.Member)
      }
    ];

    // Insert users
    const createdUsers = await User.insertMany(users);
    
    console.log(`Created ${createdUsers.length} users`);
    console.log('Database seeded successfully!');
    
    // Print login information for easy testing
    console.log('\nUse the following credentials to login:');
    createdUsers.forEach(user => {
      console.log(`- ${user.role}: ${user.email} / password123`);
    });

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeding function
seedDatabase();
