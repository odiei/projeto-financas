import { config } from 'dotenv';
import { z } from 'zod';

//considerando que o vitest altera o env.NODE_ENV para 'test' durante os testes
if (process.env.NODE_ENV === 'test') {
  config({ path: '.env.test' });
} else {
  config();
}
const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  DATABASE_URL: z.string(),
  PORT: z.number().default(3333),
});

const env1 = envSchema.safeParse(process.env);

if (env1.success === false) {
  console.error('invalid environment variables', env1.error.format());
  throw new Error('Invalid environment variables.');
}

export const env = env1.data;
