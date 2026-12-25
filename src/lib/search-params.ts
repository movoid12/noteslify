import { createSerializer, parseAsString } from 'nuqs/server';

/** Shared URL state schema for workspace pages and controls. */
export const workspaceSearchParams = {
  topic: parseAsString,
  search: parseAsString.withDefault(''),
};

export const topicIdParser = workspaceSearchParams.topic;
export const noteSearchParser = workspaceSearchParams.search;

const serializeWorkspaceParams = createSerializer(workspaceSearchParams);

export function workspaceHref(topicId: string | null = null) {
  return serializeWorkspaceParams('/', { topic: topicId });
}
