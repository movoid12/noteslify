import { Button } from '@mantine/core';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppLayout from '~/components/layouts/app-layout';
import LandingScreen from '~/components/layouts/landing-screen';
import TopicView, { TopicPlaceholder } from '~/components/topic-view';
import { WorkspaceSkeleton } from '~/components/ui/loading-state';
import { useAppSession } from '~/hooks/use-app-session';
import { useMounted } from '~/hooks/use-mounted';
import { useTopics } from '~/hooks/use-topics';

export default function TopicPage() {
  const router = useRouter();
  const mounted = useMounted();
  const { user, isPending } = useAppSession();
  const {
    data: topicsData,
    isPending: topicsPending,
    isError,
    refetch,
  } = useTopics();

  const topics = topicsData ?? [];
  const rawTopic = Array.isArray(router.query.topic)
    ? router.query.topic[0]
    : router.query.topic;

  const topic = rawTopic
    ? topics.find(
        (item) =>
          item.id === rawTopic ||
          item.title.toLowerCase() === rawTopic.toLowerCase(),
      )
    : undefined;

  return (
    <>
      <Head>
        <title>
          {topic ? `${topic.title} — Noteslify` : 'Workspace — Noteslify'}
        </title>
        <meta
          name="description"
          content="Browse notes by workspace in Noteslify."
        />
      </Head>
      {!mounted || isPending ? (
        <AppLayout>
          <WorkspaceSkeleton />
        </AppLayout>
      ) : user ? (
        <AppLayout withNavbar>
          {topicsPending || !router.isReady ? (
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
      ) : (
        <AppLayout>
          <LandingScreen />
        </AppLayout>
      )}
    </>
  );
}
