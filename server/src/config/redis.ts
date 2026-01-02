import Redis from 'ioredis';

let redisClient: Redis;
let redisSubscriber: Redis;

export const setupRedis = () => {
  redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  redisSubscriber = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

  redisClient.on('connect', () => {
    console.log('✅ Redis connected');
  });

  redisClient.on('error', (error) => {
    console.error('Redis error:', error);
  });
};

export const getRedisClient = () => redisClient;
export const getRedisSubscriber = () => redisSubscriber;