import { TRPCError } from '@trpc/server';
import { and, asc, count, eq } from 'drizzle-orm';
import { z } from 'zod';

import { notes, topics } from '~/server/db/schema';
import { createTRPCRouter, protectedProcedure } from '../trpc';

const topicTitle = z.string().trim().min(1, 'Enter a workspace name.').max(80);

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

  create: protectedProcedure
    .input(z.object({ title: topicTitle }))
    .mutation(async ({ ctx, input }) => {
      const [created] = await ctx.db
        .insert(topics)
        .values({
          title: input.title,
          userId: ctx.session.user.id,
        })
        .returning();

      return created ?? null;
    }),

  update: protectedProcedure
    .input(z.object({ id: z.string().min(1), title: topicTitle }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(topics)
        .set({ title: input.title })
        .where(
          and(eq(topics.id, input.id), eq(topics.userId, ctx.session.user.id)),
        )
        .returning();

      if (!updated) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found.',
        });
      }

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const [topic] = await ctx.db
        .select({ id: topics.id })
        .from(topics)
        .where(
          and(eq(topics.id, input.id), eq(topics.userId, ctx.session.user.id)),
        )
        .limit(1);

      if (!topic) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found.',
        });
      }

      // Delete child notes first so this stays safe even without a database
      // cascade constraint on older deployments.
      await ctx.db.delete(notes).where(eq(notes.topicId, input.id));
      await ctx.db.delete(topics).where(eq(topics.id, input.id));

      return { id: input.id };
    }),
});
