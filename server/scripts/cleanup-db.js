import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function cleanupDatabase() {
  const uri = process.env.MONGODB_URI + process.env.DB_NAME;
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    const db = client.db('pocket_planner');
    
    // Find all demo users
    const demoUsers = await db.collection('users').find({ username: 'demo' }).toArray();
    console.log('Found demo users:', demoUsers.map(u => ({ id: u._id, email: u.email })));
    
    if (demoUsers.length > 1) {
      // Keep the first one, delete the rest
      const userToKeep = demoUsers[0];
      const usersToDelete = demoUsers.slice(1);
      
      console.log('Keeping user:', userToKeep._id);
      console.log('Deleting users:', usersToDelete.map(u => u._id));
      
      for (const userToDelete of usersToDelete) {
        // Delete planners for this user
        await db.collection('planners').deleteMany({ userId: userToDelete._id });
        // Delete expenses for this user
        await db.collection('expenses').deleteMany({ userId: userToDelete._id });
        // Delete categories for this user
        await db.collection('categories').deleteMany({ userId: userToDelete._id });
        // Delete the user
        await db.collection('users').deleteOne({ _id: userToDelete._id });
        
        console.log('Deleted user and related data for:', userToDelete._id);
      }
    }
    
    // Check planners for remaining demo user
    const remainingDemoUser = await db.collection('users').findOne({ username: 'demo' });
    if (remainingDemoUser) {
      const planners = await db.collection('planners').find({ userId: remainingDemoUser._id }).toArray();
      console.log('Remaining demo user:', remainingDemoUser._id, 'has', planners.length, 'planners');
    }
    
  } finally {
    await client.close();
  }
}

cleanupDatabase().catch(console.error);
