import { mutationOptions } from '@next-safe-action/adapter-tanstack-query';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSession } from '~/hooks/use-app-session';
import {
  createWorkspace as createWorkspaceAction,
  deleteWorkspace as deleteWorkspaceAction,
  updateWorkspace as updateWorkspaceAction,
} from '~/server/actions/workspace-actions';
import { useTRPC } from '~/utils/api';

export const useWorkspaces = () => {
  const trpc = useTRPC();
  const { user } = useAppSession();

  return useQuery({
    ...trpc.workspace.getAll.queryOptions(),
    enabled: Boolean(user),
  });
};

export const useWorkspaceActions = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const invalidateWorkspaces = () => {
    void queryClient.invalidateQueries(trpc.workspace.pathFilter());
  };

  const createWorkspace = useMutation(
    mutationOptions(createWorkspaceAction, {
      onSuccess: invalidateWorkspaces,
    }),
  );

  const updateWorkspace = useMutation(
    mutationOptions(updateWorkspaceAction, {
      onSuccess: invalidateWorkspaces,
    }),
  );

  const deleteWorkspace = useMutation(
    mutationOptions(deleteWorkspaceAction, {
      onSuccess: () => {
        invalidateWorkspaces();
        void queryClient.invalidateQueries(trpc.note.pathFilter());
      },
    }),
  );

  return { createWorkspace, updateWorkspace, deleteWorkspace };
};
