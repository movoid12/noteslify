import { asc, count, eq } from 'drizzle-orm';

import { notes, topics } from '~/server/db/schema';
import { createTRPCRouter, protectedProcedure } from '../trpc';

export const topicRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        id: topics.id,
        title: topics.title,
        createdAt: topics.createdAt,
        updatedAt: topics.updatedAt,
        userId: topics.userId,
        noteCount: count(notes.id),
      })
      .from(topics)
      .leftJoin(notes, eq(notes.topicId, topics.id))
      .where(eq(topics.userId, ctx.session.user.id))
      .groupBy(topics.id)
      .orderBy(asc(topics.createdAt));

    return rows.map((row) => ({
      ...row,
      noteCount: Number(row.noteCount),
    }));
  }),
});
