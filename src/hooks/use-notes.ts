import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSession } from '~/hooks/use-app-session';
import { useTRPC } from '~/utils/api';

export const useNotes = (
  topicId?: string,
  { enabled = true }: { enabled?: boolean } = {},
) => {
  const trpc = useTRPC();
  const { user } = useAppSession();

  return useQuery({
    ...trpc.note.getAll.queryOptions({ topicId }),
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
    void queryClient.invalidateQueries(trpc.topic.pathFilter());
  };

  const createNote = useMutation(
    trpc.note.create.mutationOptions({
      onSuccess: invalidateNotes,
    }),
  );

  const updateNote = useMutation(
    trpc.note.update.mutationOptions({
      onSuccess: invalidateNotes,
    }),
  );

  const deleteNote = useMutation(
    trpc.note.delete.mutationOptions({
      onSuccess: invalidateNotes,
    }),
  );

  return { createNote, updateNote, deleteNote };
};
