import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSession } from '~/hooks/use-app-session';
import { useTRPC } from '~/utils/api';

export const useTopics = () => {
  const trpc = useTRPC();
  const { user } = useAppSession();

  return useQuery({
    ...trpc.topic.getAll.queryOptions(),
    enabled: Boolean(user),
  });
};

export const useTopicActions = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const invalidateTopics = () => {
    void queryClient.invalidateQueries(trpc.topic.pathFilter());
  };

  const createTopic = useMutation(
    trpc.topic.create.mutationOptions({
      onSuccess: invalidateTopics,
    }),
  );

  const updateTopic = useMutation(
    trpc.topic.update.mutationOptions({
      onSuccess: invalidateTopics,
    }),
  );

  const deleteTopic = useMutation(
    trpc.topic.delete.mutationOptions({
      onSuccess: () => {
        invalidateTopics();
        void queryClient.invalidateQueries(trpc.note.pathFilter());
      },
    }),
  );

  return { createTopic, updateTopic, deleteTopic };
};
