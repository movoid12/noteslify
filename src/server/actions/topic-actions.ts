'use server';

import { and, eq } from 'drizzle-orm';
import { returnServerError } from 'next-safe-action';
import { authActionClient } from '~/lib/safe-action';
import {
  createTopicInputSchema,
  deleteTopicInputSchema,
  updateTopicInputSchema,
} from '~/lib/validation';
import { notes, topics } from '~/server/db/schema';

export const createTopic = authActionClient
  .inputSchema(createTopicInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [created] = await ctx.db
      .insert(topics)
      .values({
        title: parsedInput.title,
        userId: ctx.session.user.id,
      })
      .returning({ id: topics.id, title: topics.title });

    if (!created) {
      returnServerError('Could not create the workspace.');
    }

    return created;
  });

export const updateTopic = authActionClient
  .inputSchema(updateTopicInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [updated] = await ctx.db
      .update(topics)
      .set({ title: parsedInput.title })
      .where(
        and(
          eq(topics.id, parsedInput.id),
          eq(topics.userId, ctx.session.user.id),
        ),
      )
      .returning({ id: topics.id, title: topics.title });

    if (!updated) {
      returnServerError('Workspace not found.');
    }

    return updated;
  });

export const deleteTopic = authActionClient
  .inputSchema(deleteTopicInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [topic] = await ctx.db
      .select({ id: topics.id })
      .from(topics)
      .where(
        and(
          eq(topics.id, parsedInput.id),
          eq(topics.userId, ctx.session.user.id),
        ),
      )
      .limit(1);

    if (!topic) {
      returnServerError('Workspace not found.');
    }

    // Delete child notes first so this stays safe even without a database
    // cascade constraint on older deployments.
    await ctx.db.delete(notes).where(eq(notes.topicId, parsedInput.id));
    await ctx.db.delete(topics).where(eq(topics.id, parsedInput.id));

    return { id: parsedInput.id };
  });
