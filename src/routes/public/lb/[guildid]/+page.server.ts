import { error } from '@sveltejs/kit';
import { titaniumRequest } from '#lib/helpers/titanium.ts';
import { remoteCheckToken } from '#lib/server/token.ts';
import { TITANIUM_API_URL } from '$app/env/private';

import type { PageServerLoad } from './$types';
import type { ServerBranding } from '#lib/interfaces/serverInfo.ts';
import type { GuildSettingsSchema } from '#lib/validators/settings.ts';
import type { LeaderboardConfigSchema } from '#lib/validators/index.ts';

export const load: PageServerLoad = async (event) => {
  if (!event.params.guildid) {
    error(400, 'Guild ID is required');
  }

  const tokenRecord = await remoteCheckToken(event, false);

  const botInGuild = await titaniumRequest(`${TITANIUM_API_URL}/guild/${event.params.guildid}/inguild`);
  if (!botInGuild.in_guild) {
    return { enabled: false };
  }

  const guildModules = (await titaniumRequest(
    `${TITANIUM_API_URL}/guild/${event.params.guildid}/settings`
  )) as GuildSettingsSchema;

  if (!guildModules.modules.leaderboard) {
    return { enabled: false };
  }

  const leaderboardSettings = (await titaniumRequest(
    `${TITANIUM_API_URL}/guild/${event.params.guildid}/module/leaderboard`
  )) as LeaderboardConfigSchema;

  if (!leaderboardSettings.web_leaderboard_enabled) {
    return { enabled: false };
  }

  const serverBranding = (await titaniumRequest(`${TITANIUM_API_URL}/guild/${event.params.guildid}`)) as ServerBranding;

  if (leaderboardSettings.web_login_required && !tokenRecord) {
    return { enabled: true, loginRequired: true, serverBranding };
  } else if (leaderboardSettings.web_login_required && tokenRecord) {
    const inGuild = await titaniumRequest(
      `${TITANIUM_API_URL}/user/${tokenRecord.discordUserId}/inguild/${event.params.guildid}`
    );
    if (!inGuild.in_guild) {
      return { enabled: true, noAccess: true, serverBranding };
    }
  }

  return { enabled: true, serverBranding };
};
