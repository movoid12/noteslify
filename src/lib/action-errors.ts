import { isActionMutationError } from '@next-safe-action/adapter-tanstack-query';

function findFirstMessage(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const message = value.trim();
    return message || undefined;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const message = findFirstMessage(item);
      if (message) {
        return message;
      }
    }
    return undefined;
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const messageKey of ['_errors', 'formErrors', 'fieldErrors']) {
      if (messageKey in record) {
        const message = findFirstMessage(record[messageKey]);
        if (message) {
          return message;
        }
      }
    }
    for (const [key, nested] of Object.entries(record)) {
      if (key === '_errors' || key === 'formErrors' || key === 'fieldErrors') {
        continue;
      }
      const message = findFirstMessage(nested);
      if (message) {
        return message;
      }
    }
  }

  return undefined;
}

/** Extracts a user-facing message from a failed safe action mutation. */
export function getActionErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (isActionMutationError(error)) {
    return (
      findFirstMessage(error.serverError) ??
      findFirstMessage(error.validationErrors) ??
      fallback
    );
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

/**
 * Maps server-side validation errors to the provided form fields. Supports
 * both next-safe-action's default formatted shape and the flattened shape.
 */
export function getActionFieldErrors<Key extends string>(
  error: unknown,
  fields: readonly Key[],
): Partial<Record<Key, string>> | null {
  if (!isActionMutationError(error)) {
    return null;
  }

  const { validationErrors: rawValidationErrors } = error;
  if (!rawValidationErrors) {
    return null;
  }

  const validationErrors = rawValidationErrors as Record<string, unknown>;
  const source =
    validationErrors.fieldErrors &&
    typeof validationErrors.fieldErrors === 'object'
      ? (validationErrors.fieldErrors as Record<string, unknown>)
      : validationErrors;

  const result: Partial<Record<Key, string>> = {};

  for (const field of fields) {
    const value = source[field];
    if (!value) {
      continue;
    }

    const errorList =
      typeof value === 'object' && value !== null && '_errors' in value
        ? (value as { _errors?: unknown })._errors
        : value;
    const message = findFirstMessage(errorList);

    if (message) {
      result[field] = message;
    }
  }

  return Object.keys(result).length > 0 ? result : null;
}
