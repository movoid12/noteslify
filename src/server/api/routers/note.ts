import { TRPCError } from '@trpc/server';
import { and, desc, eq } from 'drizzle-orm';
import { getNoteInputSchema, getNotesInputSchema } from '~/lib/validation';
import { notes, workspaces } from '~/server/db/schema';
import { createTRPCRouter, protectedProcedure } from '../trpc';

const noteSelection = {
  id: notes.id,
  title: notes.title,
  content: notes.content,
  workspaceId: notes.workspaceId,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
  workspaceTitle: workspaces.title,
};

export const noteRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(getNotesInputSchema)
    .query(async ({ ctx, input }) => {
      const filters = [eq(workspaces.userId, ctx.session.user.id)];
      if (input.workspaceId) {
        filters.push(eq(notes.workspaceId, input.workspaceId));
      }

      return await ctx.db
        .select(noteSelection)
        .from(notes)
        .innerJoin(workspaces, eq(notes.workspaceId, workspaces.id))
        .where(and(...filters))
        .orderBy(desc(notes.updatedAt));
    }),

  get: protectedProcedure
    .input(getNoteInputSchema)
    .query(async ({ ctx, input }) => {
      const [note] = await ctx.db
        .select(noteSelection)
        .from(notes)
        .innerJoin(workspaces, eq(notes.workspaceId, workspaces.id))
        .where(
          and(
            eq(notes.id, input.noteId),
            eq(workspaces.userId, ctx.session.user.id),
          ),
        )
        .limit(1);

      if (!note) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Note not found.' });
      }

      return note;
    }),
});
