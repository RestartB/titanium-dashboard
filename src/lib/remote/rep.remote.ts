import { query, getRequestEvent } from '$app/server';
import { error } from '@sveltejs/kit';
import { titaniumRequest } from '#lib/helpers/titanium.ts';
import { remoteCheckToken } from '#lib/server/token.ts';
import { leaderboardLimit } from '#lib/server/limits.ts';

import { z } from 'zod';
import { isGuildId } from '#lib/helpers/path.ts';

import { TITANIUM_API_URL } from '$app/env/private';
import type { RepResponse } from '#lib/interfaces/rep.ts';
import type { GuildSettingsSchema, RepConfigSchema } from '#lib/validators/index.ts';

export const getRepLeaderboard = query(
  z.object({
    guildId: z.string().refine(isGuildId, 'Invalid Guild ID'),
    limit: z.int().max(100).nonnegative(),
    offset: z.int().nonnegative()
  }),
  async ({ guildId, limit, offset }) => {
    const event = getRequestEvent();
    if (await leaderboardLimit.isLimited(event)) {
      error(429);
    }

    const tokenRecord = await remoteCheckToken(event, false);

    const botInGuild = await titaniumRequest(`${TITANIUM_API_URL}/guild/${guildId}/inguild`);
    if (!botInGuild.in_guild) {
      error(404, 'Leaderboard is disabled');
    }

    const guildModules = (await titaniumRequest(
      `${TITANIUM_API_URL}/guild/${guildId}/settings`
    )) as GuildSettingsSchema;

    if (!guildModules.modules.rep) {
      error(404, 'Leaderboard is disabled');
    }

    const repSettings = (await titaniumRequest(`${TITANIUM_API_URL}/guild/${guildId}/module/rep`)) as RepConfigSchema;
    if (!repSettings.web_leaderboard_enabled) {
      error(404, 'Leaderboard is disabled');
    }

    if (repSettings.web_login_required && !tokenRecord) {
      error(401, 'Discord auth required');
    } else if (repSettings.web_login_required && tokenRecord) {
      const inGuild = await titaniumRequest(`${TITANIUM_API_URL}/user/${tokenRecord.discordUserId}/inguild/${guildId}`);
      if (!inGuild.in_guild) {
        error(403, 'No access');
      }
    }

    const data = (await titaniumRequest(
      `${TITANIUM_API_URL}/guild/${guildId}/rep?limit=${limit}&offset=${offset}`
    )) as RepResponse;

    return data;
  }
);
