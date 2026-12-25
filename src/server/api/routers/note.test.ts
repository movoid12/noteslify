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

  it('rejects blank note titles before reaching the database', async () => {
    await expect(
      caller({ user: { id: 'user-1' } }).create({
        topicId: 'topic-1',
        title: '   ',
        content: 'Body',
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('requires a note id when fetching a note', async () => {
    await expect(
      caller({ user: { id: 'user-1' } }).get({ noteId: '' }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });
});
