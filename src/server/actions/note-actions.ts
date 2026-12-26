'use server';

import { and, eq, exists } from 'drizzle-orm';
import { returnServerError } from 'next-safe-action';
import { authActionClient } from '~/lib/safe-action';
import {
  createNoteInputSchema,
  deleteNoteInputSchema,
  updateNoteInputSchema,
} from '~/lib/validation';
import { notes, workspaces } from '~/server/db/schema';

const noteReturning = {
  id: notes.id,
  title: notes.title,
  content: notes.content,
  workspaceId: notes.workspaceId,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
};

export const createNote = authActionClient
  .inputSchema(createNoteInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [workspace] = await ctx.db
      .select({ id: workspaces.id, title: workspaces.title })
      .from(workspaces)
      .where(
        and(
          eq(workspaces.id, parsedInput.workspaceId),
          eq(workspaces.userId, ctx.session.user.id),
        ),
      )
      .limit(1);

    if (!workspace) {
      returnServerError('Workspace not found.');
    }

    const [inserted] = await ctx.db
      .insert(notes)
      .values({
        title: parsedInput.title,
        content: parsedInput.content,
        workspaceId: parsedInput.workspaceId,
      })
      .returning(noteReturning);

    if (!inserted) {
      returnServerError('Could not save the note.');
    }

    return { ...inserted, workspaceTitle: workspace.title };
  });

export const updateNote = authActionClient
  .inputSchema(updateNoteInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [destination] = await ctx.db
      .select({ id: workspaces.id, title: workspaces.title })
      .from(workspaces)
      .where(
        and(
          eq(workspaces.id, parsedInput.workspaceId),
          eq(workspaces.userId, ctx.session.user.id),
        ),
      )
      .limit(1);

    if (!destination) {
      returnServerError('Workspace not found.');
    }

    const [updated] = await ctx.db
      .update(notes)
      .set({
        title: parsedInput.title,
        content: parsedInput.content,
        workspaceId: parsedInput.workspaceId,
      })
      .where(
        and(
          eq(notes.id, parsedInput.id),
          exists(
            ctx.db
              .select({ id: workspaces.id })
              .from(workspaces)
              .where(
                and(
                  eq(workspaces.id, notes.workspaceId),
                  eq(workspaces.userId, ctx.session.user.id),
                ),
              ),
          ),
          exists(
            ctx.db
              .select({ id: workspaces.id })
              .from(workspaces)
              .where(
                and(
                  eq(workspaces.id, parsedInput.workspaceId),
                  eq(workspaces.userId, ctx.session.user.id),
                ),
              ),
          ),
        ),
      )
      .returning(noteReturning);

    if (!updated) {
      returnServerError('Note not found.');
    }

    return { ...updated, workspaceTitle: destination.title };
  });

export const deleteNote = authActionClient
  .inputSchema(deleteNoteInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [deleted] = await ctx.db
      .delete(notes)
      .where(
        and(
          eq(notes.id, parsedInput.id),
          exists(
            ctx.db
              .select({ id: workspaces.id })
              .from(workspaces)
              .where(
                and(
                  eq(workspaces.id, notes.workspaceId),
                  eq(workspaces.userId, ctx.session.user.id),
                ),
              ),
          ),
        ),
      )
      .returning({ id: notes.id });

    if (!deleted) {
      returnServerError('Note not found.');
    }

    return deleted;
  });
