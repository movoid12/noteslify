import Head from 'next/head';
import { useRouter } from 'next/router';
import AppLayout from '~/components/layouts/app-layout';
import LandingScreen from '~/components/layouts/landing-screen';
import { WorkspaceSkeleton } from '~/components/ui/loading-state';
import WorkspaceHome from '~/components/workspace-home';
import { useAppSession } from '~/hooks/use-app-session';
import { useMounted } from '~/hooks/use-mounted';

export default function Home() {
  const router = useRouter();
  const mounted = useMounted();
  const { user, isPending } = useAppSession();

  const rawTopic = Array.isArray(router.query.topic)
    ? router.query.topic[0]
    : router.query.topic;
  const selectedTopicId = rawTopic ?? null;

  return (
    <>
      <Head>
        <title>Noteslify — Calm notes workspace</title>
        <meta
          name="description"
          content="Noteslify is a calm, focused home for your notes. Organize by workspace and write in rich text or Markdown."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      {!mounted || isPending ? (
        <AppLayout>
          <WorkspaceSkeleton />
        </AppLayout>
      ) : user ? (
        <AppLayout withNavbar>
          {router.isReady ? (
            <WorkspaceHome selectedTopicId={selectedTopicId} />
          ) : (
            <WorkspaceSkeleton />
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
