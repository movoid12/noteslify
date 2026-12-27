import { describe, expect, it } from 'vitest';
import {
  createNoteInputSchema,
  deleteWorkspaceInputSchema,
  noteTitleSchema,
  updateWorkspaceInputSchema,
  workspaceTitleSchema,
} from './validation';

describe('validation schemas', () => {
  it('trims workspace names and rejects blank or overly long ones', () => {
    expect(workspaceTitleSchema.parse('  Personal  ')).toBe('Personal');
    expect(workspaceTitleSchema.safeParse('   ').success).toBe(false);
    expect(workspaceTitleSchema.safeParse('a'.repeat(81)).success).toBe(false);
  });

  it('trims note titles and rejects blank or overly long ones', () => {
    expect(noteTitleSchema.parse('  Ideas  ')).toBe('Ideas');
    expect(noteTitleSchema.safeParse('   ').success).toBe(false);
    expect(noteTitleSchema.safeParse('a'.repeat(201)).success).toBe(false);
  });

  it('normalizes valid note input', () => {
    expect(
      createNoteInputSchema.parse({
        workspaceId: '  workspace-1  ',
        title: '  First note  ',
        content: '  Hello world  ',
      }),
    ).toEqual({
      workspaceId: 'workspace-1',
      title: 'First note',
      content: 'Hello world',
    });
  });

  it('rejects empty note content and identifiers', () => {
    expect(
      createNoteInputSchema.safeParse({
        workspaceId: 'workspace-1',
        title: 'Title',
        content: '   ',
      }).success,
    ).toBe(false);
    expect(deleteWorkspaceInputSchema.safeParse({ id: '   ' }).success).toBe(
      false,
    );
    expect(
      updateWorkspaceInputSchema.safeParse({ id: 'workspace-1', title: '   ' })
        .success,
    ).toBe(false);
  });
});
