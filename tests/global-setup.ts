import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import path from 'path';

async function globalSetup() {
  const databaseUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/thecueroom_test';
  
  try {
    // Connect to database
    const client = postgres(databaseUrl);
    const db = drizzle(client);
    
    // Run migrations
    await migrate(db, { 
      migrationsFolder: path.resolve(__dirname, '../packages/schemas/migrations') 
    });
    
    // Run seed data
    const { seed } = await import('../packages/schemas/src/seed');
    await seed();
    
    await client.end();
    
    console.log('✅ Test database setup completed');
  } catch (error) {
    console.error('❌ Test database setup failed:', error);
    process.exit(1);
  }
}

export default globalSetup;
