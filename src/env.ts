import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod';

export const variables = defineEnvVars({
  TITANIUM_API_URL: { static: true },
  DISCORD_CLIENT_ID: { schema: z.string().min(1) },
  MODE: { static: true },
  DISCORD_CLIENT_SECRET: { schema: z.string().min(1) },
  DISCORD_REDIRECT_URI: { static: true },
  DATABASE_SECRET: { static: true },
  DATABASE_URL: { static: true },
  KLIPY_KEY: { static: true }
});
