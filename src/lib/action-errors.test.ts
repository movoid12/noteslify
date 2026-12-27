import { ActionMutationError } from '@next-safe-action/adapter-tanstack-query';
import { describe, expect, it } from 'vitest';
import { getActionErrorMessage, getActionFieldErrors } from './action-errors';

describe('action error helpers', () => {
  it('returns the server error message', () => {
    const error = new ActionMutationError<string, undefined>({
      serverError: 'Workspace not found.',
    });

    expect(getActionErrorMessage(error, 'Fallback')).toBe(
      'Workspace not found.',
    );
    expect(getActionFieldErrors(error, ['title'])).toBeNull();
  });

  it('extracts the first validation message from formatted errors', () => {
    const error = new ActionMutationError<
      string,
      { title?: { _errors?: string[] } }
    >({
      validationErrors: {
        // biome-ignore lint/style/useNamingConvention: next-safe-action error shape
        title: { _errors: ['Enter a note title.'] },
      },
    });

    expect(getActionErrorMessage(error, 'Fallback')).toBe(
      'Enter a note title.',
    );
    expect(getActionFieldErrors(error, ['title', 'content'])).toEqual({
      title: 'Enter a note title.',
    });
  });

  it('extracts field errors from flattened errors', () => {
    const error = new ActionMutationError<
      string,
      { formErrors: string[]; fieldErrors: { content?: string[] } }
    >({
      validationErrors: {
        formErrors: [],
        fieldErrors: { content: ['Write something in your note.'] },
      },
    });

    expect(getActionFieldErrors(error, ['title', 'content'])).toEqual({
      content: 'Write something in your note.',
    });
  });

  it('falls back for unknown errors', () => {
    expect(getActionErrorMessage(new Error('Network down'), 'Fallback')).toBe(
      'Network down',
    );
    expect(getActionErrorMessage(null, 'Fallback')).toBe('Fallback');
  });
});
