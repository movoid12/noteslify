import { headers } from 'next/headers';
import { createSafeActionClient, returnServerError } from 'next-safe-action';
import { auth } from '~/lib/auth';
import { db } from '~/server/db';

export const actionClient = createSafeActionClient({
  handleServerError(error) {
    console.error('Server action failed:', error);
    return 'Something went wrong. Please try again.';
  },
});

/**
 * Base client for actions that require an authenticated user. The session and
 * database handle are added to the action context.
 */
export const authActionClient = actionClient.use(async ({ next }) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    returnServerError('You must be signed in to do that.');
  }

  return next({
    ctx: {
      session,
      db,
    },
  });
});
