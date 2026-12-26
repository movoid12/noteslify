'use server';

import { and, eq, exists } from 'drizzle-orm';
import { returnServerError } from 'next-safe-action';
import { authActionClient } from '~/lib/safe-action';
import {
  createNoteInputSchema,
  deleteNoteInputSchema,
  updateNoteInputSchema,
} from '~/lib/validation';
import { notes, topics } from '~/server/db/schema';

const noteReturning = {
  id: notes.id,
  title: notes.title,
  content: notes.content,
  topicId: notes.topicId,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
};

export const createNote = authActionClient
  .inputSchema(createNoteInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [topic] = await ctx.db
      .select({ id: topics.id, title: topics.title })
      .from(topics)
      .where(
        and(
          eq(topics.id, parsedInput.topicId),
          eq(topics.userId, ctx.session.user.id),
        ),
      )
      .limit(1);

    if (!topic) {
      returnServerError('Workspace not found.');
    }

    const [inserted] = await ctx.db
      .insert(notes)
      .values({
        title: parsedInput.title,
        content: parsedInput.content,
        topicId: parsedInput.topicId,
      })
      .returning(noteReturning);

    if (!inserted) {
      returnServerError('Could not save the note.');
    }

    return { ...inserted, topicTitle: topic.title };
  });

export const updateNote = authActionClient
  .inputSchema(updateNoteInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [destination] = await ctx.db
      .select({ id: topics.id, title: topics.title })
      .from(topics)
      .where(
        and(
          eq(topics.id, parsedInput.topicId),
          eq(topics.userId, ctx.session.user.id),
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
        topicId: parsedInput.topicId,
      })
      .where(
        and(
          eq(notes.id, parsedInput.id),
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
                  eq(topics.id, parsedInput.topicId),
                  eq(topics.userId, ctx.session.user.id),
                ),
              ),
          ),
        ),
      )
      .returning(noteReturning);

    if (!updated) {
      returnServerError('Note not found.');
    }

    return { ...updated, topicTitle: destination.title };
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
      .returning({ id: notes.id });

    if (!deleted) {
      returnServerError('Note not found.');
    }

    return deleted;
  });
