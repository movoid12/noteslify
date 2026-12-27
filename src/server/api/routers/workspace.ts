import { asc, count, eq } from 'drizzle-orm';

import { notes, workspaces } from '~/server/db/schema';
import { createTRPCRouter, protectedProcedure } from '../trpc';

export const workspaceRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        id: workspaces.id,
        title: workspaces.title,
        createdAt: workspaces.createdAt,
        updatedAt: workspaces.updatedAt,
        userId: workspaces.userId,
        noteCount: count(notes.id),
      })
      .from(workspaces)
      .leftJoin(notes, eq(notes.workspaceId, workspaces.id))
      .where(eq(workspaces.userId, ctx.session.user.id))
      .groupBy(workspaces.id)
      .orderBy(asc(workspaces.createdAt));

    return rows.map((row) => ({
      ...row,
      noteCount: Number(row.noteCount),
    }));
  }),
});
