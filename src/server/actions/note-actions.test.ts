import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getSession, db } = vi.hoisted(() => ({
  getSession: vi.fn(),
  db: {
    select: vi.fn(),
  },
}));

vi.mock('next/headers', () => ({
  headers: async () => new Headers(),
}));
vi.mock('~/lib/auth', () => ({
  auth: { api: { getSession } },
}));
vi.mock('~/server/db', () => ({ db }));

import { createNote } from './note-actions';

describe('note actions', () => {
  beforeEach(() => {
    getSession.mockReset();
    db.select.mockReset();
  });

  it('rejects unauthenticated callers before touching the database', async () => {
    getSession.mockResolvedValue(null);

    const result = await createNote({
      workspaceId: 'workspace-1',
      title: 'Title',
      content: 'Body',
    });

    expect(result.serverError).toBe('You must be signed in to do that.');
    expect(db.select).not.toHaveBeenCalled();
  });

  it('returns validation errors for invalid input before touching the database', async () => {
    getSession.mockResolvedValue({ user: { id: 'user-1' } });

    const result = await createNote({
      workspaceId: 'workspace-1',
      title: '   ',
      content: 'Body',
    });

    expect(result.serverError).toBeUndefined();
    expect(result.validationErrors).toMatchObject({
      // biome-ignore lint/style/useNamingConvention: next-safe-action error shape
      title: { _errors: ['Enter a note title.'] },
    });
    expect(db.select).not.toHaveBeenCalled();
  });
});
