import { describe, expect, it, vi } from 'vitest';

vi.mock('~/lib/auth', () => ({ auth: {} }));
vi.mock('~/server/db', () => ({ db: {} }));

import { noteRouter } from './note';

const caller = (session: { user: { id: string } } | null) =>
  noteRouter.createCaller({ db: {} as never, session } as never);

describe('noteRouter', () => {
  it('rejects unauthenticated callers', async () => {
    await expect(caller(null).getAll({})).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
  });

  it('requires a note id when fetching a note', async () => {
    await expect(
      caller({ user: { id: 'user-1' } }).get({ noteId: '' }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects an empty workspace filter', async () => {
    await expect(
      caller({ user: { id: 'user-1' } }).getAll({ workspaceId: '   ' }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });
});
