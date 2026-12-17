import { defineEnvVars } from '@sveltejs/kit/env';

// @migration-task Review dynamic environment variables. They accept missing values (`undefined`), add stricter validation where a value is required.
export const variables = defineEnvVars({
  TITANIUM_API_URL: { static: true },
  DISCORD_CLIENT_ID: { schema: (input) => input },
  MODE: { static: true },
  DISCORD_CLIENT_SECRET: { schema: (input) => input },
  DISCORD_REDIRECT_URI: { static: true },
  DATABASE_SECRET: { static: true },
  DATABASE_URL: { static: true },
  KLIPY_KEY: { static: true }
});
