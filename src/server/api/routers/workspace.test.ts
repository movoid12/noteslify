import { describe, expect, it, vi } from 'vitest';

vi.mock('~/lib/auth', () => ({ auth: {} }));
vi.mock('~/server/db', () => ({ db: {} }));

import { workspaceRouter } from './workspace';

const caller = (session: { user: { id: string } } | null) =>
  workspaceRouter.createCaller({ db: {} as never, session } as never);

describe('workspaceRouter', () => {
  it('rejects unauthenticated callers', async () => {
    await expect(caller(null).getAll()).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
  });
});
