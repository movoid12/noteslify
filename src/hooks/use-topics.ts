import { mutationOptions } from '@next-safe-action/adapter-tanstack-query';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSession } from '~/hooks/use-app-session';
import {
  createTopic as createTopicAction,
  deleteTopic as deleteTopicAction,
  updateTopic as updateTopicAction,
} from '~/server/actions/topic-actions';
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
    mutationOptions(createTopicAction, {
      onSuccess: invalidateTopics,
    }),
  );

  const updateTopic = useMutation(
    mutationOptions(updateTopicAction, {
      onSuccess: invalidateTopics,
    }),
  );

  const deleteTopic = useMutation(
    mutationOptions(deleteTopicAction, {
      onSuccess: () => {
        invalidateTopics();
        void queryClient.invalidateQueries(trpc.note.pathFilter());
      },
    }),
  );

  return { createTopic, updateTopic, deleteTopic };
};
