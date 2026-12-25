import { TRPCError } from '@trpc/server';
import { and, desc, eq, exists } from 'drizzle-orm';
import { z } from 'zod';
import { notes, topics } from '~/server/db/schema';
import { createTRPCRouter, protectedProcedure } from '../trpc';

const noteTitle = z.string().trim().min(1, 'Enter a note title.').max(200);
const noteContent = z.string().trim().min(1, 'Write something in your note.');

const noteSelection = {
  id: notes.id,
  title: notes.title,
  content: notes.content,
  topicId: notes.topicId,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
  topicTitle: topics.title,
};

export const noteRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(z.object({ topicId: z.string().min(1).optional() }))
    .query(async ({ ctx, input }) => {
      const filters = [eq(topics.userId, ctx.session.user.id)];
      if (input.topicId) {
        filters.push(eq(notes.topicId, input.topicId));
      }

      return await ctx.db
        .select(noteSelection)
        .from(notes)
        .innerJoin(topics, eq(notes.topicId, topics.id))
        .where(and(...filters))
        .orderBy(desc(notes.updatedAt));
    }),

  get: protectedProcedure
    .input(z.object({ noteId: z.string().min(1) }))
    .query(async ({ ctx, input }) => {
      const [note] = await ctx.db
        .select(noteSelection)
        .from(notes)
        .innerJoin(topics, eq(notes.topicId, topics.id))
        .where(
          and(
            eq(notes.id, input.noteId),
            eq(topics.userId, ctx.session.user.id),
          ),
        )
        .limit(1);

      if (!note) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Note not found.' });
      }

      return note;
    }),

  create: protectedProcedure
    .input(
      z.object({
        topicId: z.string().min(1),
        title: noteTitle,
        content: noteContent,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [topic] = await ctx.db
        .select({ id: topics.id, title: topics.title })
        .from(topics)
        .where(
          and(
            eq(topics.id, input.topicId),
            eq(topics.userId, ctx.session.user.id),
          ),
        )
        .limit(1);

      if (!topic) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found.',
        });
      }

      const [inserted] = await ctx.db
        .insert(notes)
        .values({
          title: input.title,
          content: input.content,
          topicId: input.topicId,
        })
        .returning();

      if (!inserted) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Could not save the note.',
        });
      }

      return { ...inserted, topicTitle: topic.title };
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        topicId: z.string().min(1),
        title: noteTitle,
        content: noteContent,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [destination] = await ctx.db
        .select({ id: topics.id, title: topics.title })
        .from(topics)
        .where(
          and(
            eq(topics.id, input.topicId),
            eq(topics.userId, ctx.session.user.id),
          ),
        )
        .limit(1);

      if (!destination) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found.',
        });
      }

      const [updated] = await ctx.db
        .update(notes)
        .set({
          title: input.title,
          content: input.content,
          topicId: input.topicId,
        })
        .where(
          and(
            eq(notes.id, input.id),
            exists(
              ctx.db
                .select({ id: topics.id })
                .from(topics)
                .where(
                  and(
                    eq(topics.id, notes.topicId),
                    eq(topics.userId, ctx.session.user.id),
                  ),
                ),
            ),
            exists(
              ctx.db
                .select({ id: topics.id })
                .from(topics)
                .where(
                  and(
                    eq(topics.id, input.topicId),
                    eq(topics.userId, ctx.session.user.id),
                  ),
                ),
            ),
          ),
        )
        .returning();

      if (!updated) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Note not found.',
        });
      }

      return { ...updated, topicTitle: destination.title };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const [deleted] = await ctx.db
        .delete(notes)
        .where(
          and(
            eq(notes.id, input.id),
            exists(
              ctx.db
                .select({ id: topics.id })
                .from(topics)
                .where(
                  and(
                    eq(topics.id, notes.topicId),
                    eq(topics.userId, ctx.session.user.id),
                  ),
                ),
            ),
          ),
        )
        .returning();

      if (!deleted) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Note not found.' });
      }

      return deleted;
    }),
});
