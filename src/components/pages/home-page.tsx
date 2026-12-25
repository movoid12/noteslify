'use client';

import { useQueryState } from 'nuqs';
import AppLayout from '~/components/layouts/app-layout';
import LandingScreen from '~/components/layouts/landing-screen';
import { WorkspaceSkeleton } from '~/components/ui/loading-state';
import WorkspaceHome from '~/components/workspace-home';
import { useAppSession } from '~/hooks/use-app-session';
import { useMounted } from '~/hooks/use-mounted';
import { topicIdParser } from '~/lib/search-params';

export default function HomePage() {
  const mounted = useMounted();
  const { user, isPending } = useAppSession();
  const [selectedTopicId] = useQueryState('topic', topicIdParser);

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
      <WorkspaceHome selectedTopicId={selectedTopicId} />
    </AppLayout>
  );
}
