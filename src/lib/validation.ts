import { z } from 'zod';

/**
 * Shared input schemas used by both Server Actions and tRPC procedures.
 * Keeping them here guarantees that client-facing validation and server-side
 * validation never drift apart.
 */

export const workspaceIdSchema = z
  .string()
  .trim()
  .min(1, 'Missing workspace identifier.');

export const noteIdSchema = z
  .string()
  .trim()
  .min(1, 'Missing note identifier.');

export const topicTitleSchema = z
  .string()
  .trim()
  .min(1, 'Enter a workspace name.')
  .max(80, 'Keep workspace names under 80 characters.');

export const noteTitleSchema = z
  .string()
  .trim()
  .min(1, 'Enter a note title.')
  .max(200, 'Keep note titles under 200 characters.');

export const noteContentSchema = z
  .string()
  .trim()
  .min(1, 'Write something in your note.');

export const createTopicInputSchema = z.object({
  title: topicTitleSchema,
});

export const updateTopicInputSchema = z.object({
  id: workspaceIdSchema,
  title: topicTitleSchema,
});

export const deleteTopicInputSchema = z.object({
  id: workspaceIdSchema,
});

export const getNotesInputSchema = z.object({
  topicId: workspaceIdSchema.optional(),
});

export const getNoteInputSchema = z.object({
  noteId: noteIdSchema,
});

export const createNoteInputSchema = z.object({
  topicId: workspaceIdSchema,
  title: noteTitleSchema,
  content: noteContentSchema,
});

export const updateNoteInputSchema = z.object({
  id: noteIdSchema,
  topicId: workspaceIdSchema,
  title: noteTitleSchema,
  content: noteContentSchema,
});

export const deleteNoteInputSchema = z.object({
  id: noteIdSchema,
});

export type CreateTopicInput = z.infer<typeof createTopicInputSchema>;
export type UpdateTopicInput = z.infer<typeof updateTopicInputSchema>;
export type DeleteTopicInput = z.infer<typeof deleteTopicInputSchema>;
export type GetNotesInput = z.infer<typeof getNotesInputSchema>;
export type GetNoteInput = z.infer<typeof getNoteInputSchema>;
export type CreateNoteInput = z.infer<typeof createNoteInputSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteInputSchema>;
export type DeleteNoteInput = z.infer<typeof deleteNoteInputSchema>;
