import { TRPCError } from '@trpc/server';
import { and, desc, eq } from 'drizzle-orm';
import { getNoteInputSchema, getNotesInputSchema } from '~/lib/validation';
import { notes, topics } from '~/server/db/schema';
import { createTRPCRouter, protectedProcedure } from '../trpc';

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
    .input(getNotesInputSchema)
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
    .input(getNoteInputSchema)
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
});
