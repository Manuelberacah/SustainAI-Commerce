import OpenAI from 'openai';
import { env } from '../config/env.js';

const clientConfig = {
  apiKey: env.aiApiKey
};

if (env.aiBaseUrl) {
  clientConfig.baseURL = env.aiBaseUrl;
}

export const openAiClient = new OpenAI(clientConfig);
