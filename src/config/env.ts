import 'dotenv/config';
import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z
    .string()
    .transform(Number)
    .pipe(z.number().min(1).max(65535))
    .default(3000),
  DATABASE_PATH: z.string().default('database.sqlite'),
  DATABASE_IN_MEMORY: z
    .string()
    .transform((val) => val === 'true')
    .pipe(z.boolean())
    .default(true),
  THROTTLE_LIMIT: z
    .string()
    .transform(Number)
    .pipe(z.number().min(1).max(1000))
    .default(10),
});

export type EnvConfig = z.infer<typeof envSchema>;

const validateEnv = (): EnvConfig => {
  try {
    return envSchema.parse(process.env);
  } catch (e) {
    const error = e as Error;
    const messageError = `❌Boostrap Error: \n${error.message}\nStack: ${error.stack}`;
    console.error(messageError);
    process.exit(1);
  }
};

export const ENV = validateEnv();
