import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod';

export const variables = defineEnvVars({
  TITANIUM_API_URL: {},
  DISCORD_CLIENT_ID: { schema: z.string().min(1) },
  DISCORD_CLIENT_SECRET: { schema: z.string().min(1) },
  DISCORD_REDIRECT_URI: {},
  DATABASE_SECRET: {},
  DATABASE_URL: {},
  KLIPY_KEY: {}
});
