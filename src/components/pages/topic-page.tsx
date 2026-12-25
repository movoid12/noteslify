'use client';

import { Button } from '@mantine/core';
import Link from 'next/link';
import { useEffect } from 'react';
import AppLayout from '~/components/layouts/app-layout';
import LandingScreen from '~/components/layouts/landing-screen';
import TopicView, { TopicPlaceholder } from '~/components/topic-view';
import { WorkspaceSkeleton } from '~/components/ui/loading-state';
import { useAppSession } from '~/hooks/use-app-session';
import { useMounted } from '~/hooks/use-mounted';
import { useTopics } from '~/hooks/use-topics';

export default function TopicPage({ topic: rawTopic }: { topic: string }) {
  const mounted = useMounted();
  const { user, isPending } = useAppSession();
  const {
    data: topicsData,
    isPending: topicsPending,
    isError,
    refetch,
  } = useTopics();

  const topics = topicsData ?? [];
  const topic = topics.find(
    (item) =>
      item.id === rawTopic ||
      item.title.toLowerCase() === rawTopic.toLowerCase(),
  );
  const pageTitle = topic
    ? `${topic.title} — Noteslify`
    : 'Workspace — Noteslify';

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  if (!mounted || isPending) {
    return (
      <AppLayout>
        <WorkspaceSkeleton />
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <LandingScreen />
      </AppLayout>
    );
  }

  return (
    <AppLayout withNavbar>
      {topicsPending ? (
        <WorkspaceSkeleton />
      ) : isError ? (
        <TopicPlaceholder
          title="Couldn't load this workspace"
          text="Something went wrong while loading your workspaces."
        >
          <Button variant="default" onClick={() => void refetch()}>
            Try again
          </Button>
        </TopicPlaceholder>
      ) : topic ? (
        <TopicView topic={topic} />
      ) : (
        <TopicPlaceholder
          title="Workspace not found"
          text="This workspace may have been deleted or it belongs to another account."
        >
          <Button component={Link} href="/" variant="default">
            Back to workspace
          </Button>
        </TopicPlaceholder>
      )}
    </AppLayout>
  );
}
