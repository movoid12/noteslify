import { describe, expect, it } from 'vitest';
import {
  createNoteInputSchema,
  deleteTopicInputSchema,
  noteTitleSchema,
  topicTitleSchema,
  updateTopicInputSchema,
} from './validation';

describe('validation schemas', () => {
  it('trims workspace names and rejects blank or overly long ones', () => {
    expect(topicTitleSchema.parse('  Personal  ')).toBe('Personal');
    expect(topicTitleSchema.safeParse('   ').success).toBe(false);
    expect(topicTitleSchema.safeParse('a'.repeat(81)).success).toBe(false);
  });

  it('trims note titles and rejects blank or overly long ones', () => {
    expect(noteTitleSchema.parse('  Ideas  ')).toBe('Ideas');
    expect(noteTitleSchema.safeParse('   ').success).toBe(false);
    expect(noteTitleSchema.safeParse('a'.repeat(201)).success).toBe(false);
  });

  it('normalizes valid note input', () => {
    expect(
      createNoteInputSchema.parse({
        topicId: '  topic-1  ',
        title: '  First note  ',
        content: '  Hello world  ',
      }),
    ).toEqual({
      topicId: 'topic-1',
      title: 'First note',
      content: 'Hello world',
    });
  });

  it('rejects empty note content and identifiers', () => {
    expect(
      createNoteInputSchema.safeParse({
        topicId: 'topic-1',
        title: 'Title',
        content: '   ',
      }).success,
    ).toBe(false);
    expect(deleteTopicInputSchema.safeParse({ id: '   ' }).success).toBe(false);
    expect(
      updateTopicInputSchema.safeParse({ id: 'topic-1', title: '   ' }).success,
    ).toBe(false);
  });
});
