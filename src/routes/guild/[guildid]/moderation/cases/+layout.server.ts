import { titaniumRequest } from '#lib/helpers/titanium.ts';
import { TITANIUM_API_URL } from '$app/env/private';

import type { GuildSettingsSchema } from '#lib/validators/index.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
  const serverSettings = (await titaniumRequest(
    `${TITANIUM_API_URL}/guild/${locals.guildId}/settings`
  )) as GuildSettingsSchema;

  return { moderationEnabled: serverSettings.modules.moderation };
};
