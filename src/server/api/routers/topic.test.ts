import { describe, expect, it, vi } from 'vitest';

vi.mock('~/lib/auth', () => ({ auth: {} }));
vi.mock('~/server/db', () => ({ db: {} }));

import { topicRouter } from './topic';

const caller = (session: { user: { id: string } } | null) =>
  topicRouter.createCaller({ db: {} as never, session } as never);

describe('topicRouter', () => {
  it('rejects unauthenticated callers', async () => {
    await expect(caller(null).getAll()).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
  });
});
