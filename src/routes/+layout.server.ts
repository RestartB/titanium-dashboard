import { checkToken } from '#lib/server/token.ts';

import type { LayoutServerLoad } from './$types';
import type { UserInfo } from '#lib/interfaces/userInfo.ts';

export const load: LayoutServerLoad = async (event) => {
  let userData: UserInfo | null = null;

  const { token } = await checkToken(event);
  if (!token) {
    return { userData };
  }

  const userRequest = await event.fetch('/api/identify');

  if (userRequest.status === 401) {
    return { userData };
  }

  if (!userRequest.ok) {
    console.error('Failed to fetch user data:', await userRequest.text());
    return { userData };
  }
  userData = await userRequest.json();

  return { userData };
};
