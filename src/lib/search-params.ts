import { createSerializer, parseAsString } from 'nuqs/server';

/** Shared URL state schema for workspace pages and controls. */
export const workspaceSearchParams = {
  workspace: parseAsString,
  search: parseAsString.withDefault(''),
};

export const workspaceIdParser = workspaceSearchParams.workspace;
export const noteSearchParser = workspaceSearchParams.search;

const serializeWorkspaceParams = createSerializer(workspaceSearchParams);

export function workspaceHref(workspaceId: string | null = null) {
  return serializeWorkspaceParams('/', { workspace: workspaceId });
}
