import mongoose from 'mongoose';
import { Pool } from 'pg';
import Redis from 'ioredis';

let mongoConnection: typeof mongoose;
let pgPool: Pool;
let redisClient: Redis;

export const connectDB = async () => {
  try {
    // MongoDB for messages and events
    mongoConnection = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/zapchat', {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ MongoDB connected');

    // PostgreSQL for users and relationships
    pgPool = new Pool({
      connectionString: process.env.POSTGRES_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    
    await pgPool.query('SELECT NOW()');
    console.log('✅ PostgreSQL connected');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

export const getMongoConnection = () => mongoConnection;
export const getPgPool = () => pgPool;