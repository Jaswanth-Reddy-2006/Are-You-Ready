import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('4000'),
  DATABASE_URL: z.string().default('postgresql://localhost:5432/areyouready'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  JWT_SECRET: z.string().default('dev_jwt_secret_change_in_production'),
  JWT_REFRESH_SECRET: z.string().default('dev_refresh_secret_change_in_production'),
  FRONTEND_URL: z.string().default('http://localhost:3000'),
  AI_ENGINE_URL: z.string().default('http://localhost:8000'),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.warn('⚠️  Missing environment variables, using defaults:', _env.error.format());
}

export const env = _env.success ? _env.data : envSchema.parse({});
