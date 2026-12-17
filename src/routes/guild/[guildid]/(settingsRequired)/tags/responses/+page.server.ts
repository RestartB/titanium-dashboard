import { TITANIUM_API_URL } from '$app/env/private';
import { titaniumRequest } from '#lib/helpers/titanium.ts';
import type { TagsId } from '#lib/interfaces/tags.ts';
import type { PageServerLoad } from './$types';

type TagIdsResponse = {
  tags: TagsId[];
};

export const load: PageServerLoad = async ({ locals }) => {
  // Get data
  const response: TagIdsResponse = await titaniumRequest(TITANIUM_API_URL + '/guild/' + locals.guildId + '/tags/ids');
  return { ...response };
};
