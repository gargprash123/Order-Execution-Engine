import IORedis from 'ioredis';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config(); // Load .env file if present

// Use Environment Variables (for Cloud) OR default to Localhost (for Docker)
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379');
const REDIS_PASSWORD = process.env.REDIS_PASSWORD || undefined;
const DB_CONNECTION_STRING = process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/order_engine';

// REDIS CONFIG
const redisOptions = {
    host: REDIS_HOST,
    port: REDIS_PORT,
    password: REDIS_PASSWORD,
    maxRetriesPerRequest: null
};

export const connection = new IORedis(redisOptions);
export const redisPublisher = new IORedis(redisOptions);
export const redisSubscriber = new IORedis(redisOptions);

// POSTGRES CONFIG
export const pgPool = new Pool({
    connectionString: DB_CONNECTION_STRING,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false // Enable SSL for cloud
});

export const QUEUE_NAME = 'order-execution-queue';
export const CHANNEL_NAME = 'order-updates';