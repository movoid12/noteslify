'use server';

import { and, eq } from 'drizzle-orm';
import { returnServerError } from 'next-safe-action';
import { authActionClient } from '~/lib/safe-action';
import {
  createWorkspaceInputSchema,
  deleteWorkspaceInputSchema,
  updateWorkspaceInputSchema,
} from '~/lib/validation';
import { notes, workspaces } from '~/server/db/schema';

export const createWorkspace = authActionClient
  .inputSchema(createWorkspaceInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [created] = await ctx.db
      .insert(workspaces)
      .values({
        title: parsedInput.title,
        userId: ctx.session.user.id,
      })
      .returning({ id: workspaces.id, title: workspaces.title });

    if (!created) {
      returnServerError('Could not create the workspace.');
    }

    return created;
  });

export const updateWorkspace = authActionClient
  .inputSchema(updateWorkspaceInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [updated] = await ctx.db
      .update(workspaces)
      .set({ title: parsedInput.title })
      .where(
        and(
          eq(workspaces.id, parsedInput.id),
          eq(workspaces.userId, ctx.session.user.id),
        ),
      )
      .returning({ id: workspaces.id, title: workspaces.title });

    if (!updated) {
      returnServerError('Workspace not found.');
    }

    return updated;
  });

export const deleteWorkspace = authActionClient
  .inputSchema(deleteWorkspaceInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [workspace] = await ctx.db
      .select({ id: workspaces.id })
      .from(workspaces)
      .where(
        and(
          eq(workspaces.id, parsedInput.id),
          eq(workspaces.userId, ctx.session.user.id),
        ),
      )
      .limit(1);

    if (!workspace) {
      returnServerError('Workspace not found.');
    }

    // Delete child notes first so this stays safe even without a database
    // cascade constraint on older deployments.
    await ctx.db.delete(notes).where(eq(notes.workspaceId, parsedInput.id));
    await ctx.db.delete(workspaces).where(eq(workspaces.id, parsedInput.id));

    return { id: parsedInput.id };
  });
