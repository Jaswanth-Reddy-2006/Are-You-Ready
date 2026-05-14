import Redis from 'ioredis';
import { env } from '../config/env';

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

redis.on('error', (err) => {
  console.error('Redis error:', err);
});

redis.on('connect', () => {
  console.log('Connected to Redis successfully');
});

export const cacheSet = async (key: string, value: any, ttlInSeconds = 3600) => {
  await redis.set(key, JSON.stringify(value), 'EX', ttlInSeconds);
};

export const cacheGet = async <T>(key: string): Promise<T | null> => {
  const data = await redis.get(key);
  return data ? JSON.parse(data) : null;
};

export const cacheDelete = async (key: string) => {
  await redis.del(key);
};
