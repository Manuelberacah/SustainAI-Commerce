import { config } from 'dotenv';

config();

const aiProvider = (process.env.AI_PROVIDER ?? 'openai').toLowerCase();
const inferredApiKey =
  process.env.AI_API_KEY ??
  (aiProvider === 'groq' ? process.env.GROQ_API_KEY : process.env.OPENAI_API_KEY);

const requiredVars = ['DATABASE_URL'];

for (const name of requiredVars) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

if (!inferredApiKey) {
  throw new Error('Missing required environment variable: AI_API_KEY (or OPENAI_API_KEY / GROQ_API_KEY)');
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL,
  aiProvider,
  aiApiKey: inferredApiKey,
  aiModel:
    process.env.AI_MODEL ??
    (aiProvider === 'groq'
      ? process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile'
      : process.env.OPENAI_MODEL ?? 'gpt-4o-mini'),
  aiBaseUrl:
    process.env.AI_BASE_URL ??
    (aiProvider === 'groq' ? process.env.GROQ_BASE_URL ?? 'https://api.groq.com/openai/v1' : null),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900000),
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX ?? 100)
};
