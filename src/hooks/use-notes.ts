import { mutationOptions } from '@next-safe-action/adapter-tanstack-query';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSession } from '~/hooks/use-app-session';
import {
  createNote as createNoteAction,
  deleteNote as deleteNoteAction,
  updateNote as updateNoteAction,
} from '~/server/actions/note-actions';
import { useTRPC } from '~/utils/api';

export const useNotes = (
  workspaceId?: string,
  { enabled = true }: { enabled?: boolean } = {},
) => {
  const trpc = useTRPC();
  const { user } = useAppSession();

  return useQuery({
    ...trpc.note.getAll.queryOptions({ workspaceId }),
    enabled: Boolean(user) && enabled,
  });
};

export const useNote = (
  noteId?: string,
  { enabled = true }: { enabled?: boolean } = {},
) => {
  const trpc = useTRPC();
  const { user } = useAppSession();

  return useQuery({
    ...trpc.note.get.queryOptions({ noteId: noteId ?? '' }),
    enabled: Boolean(user && noteId) && enabled,
  });
};

export const useNoteActions = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const invalidateNotes = () => {
    void queryClient.invalidateQueries(trpc.note.pathFilter());
    void queryClient.invalidateQueries(trpc.workspace.pathFilter());
  };

  const createNote = useMutation(
    mutationOptions(createNoteAction, {
      onSuccess: invalidateNotes,
    }),
  );

  const updateNote = useMutation(
    mutationOptions(updateNoteAction, {
      onSuccess: invalidateNotes,
    }),
  );

  const deleteNote = useMutation(
    mutationOptions(deleteNoteAction, {
      onSuccess: invalidateNotes,
    }),
  );

  return { createNote, updateNote, deleteNote };
};
