'use client';

import { Button } from '@mantine/core';
import Link from 'next/link';
import { useEffect } from 'react';
import AppLayout from '~/components/layouts/app-layout';
import LandingScreen from '~/components/layouts/landing-screen';
import { WorkspaceSkeleton } from '~/components/ui/loading-state';
import WorkspaceView, {
  WorkspacePlaceholder,
} from '~/components/workspace-view';
import { useAppSession } from '~/hooks/use-app-session';
import { useMounted } from '~/hooks/use-mounted';
import { useWorkspaces } from '~/hooks/use-workspaces';

export default function WorkspacePage({
  workspace: rawWorkspace,
}: {
  workspace: string;
}) {
  const mounted = useMounted();
  const { user, isPending } = useAppSession();
  const {
    data: workspacesData,
    isPending: workspacesPending,
    isError,
    refetch,
  } = useWorkspaces();

  const workspaces = workspacesData ?? [];
  const workspace = workspaces.find(
    (item) =>
      item.id === rawWorkspace ||
      item.title.toLowerCase() === rawWorkspace.toLowerCase(),
  );
  const pageTitle = workspace
    ? `${workspace.title} — Noteslify`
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
      {workspacesPending ? (
        <WorkspaceSkeleton />
      ) : isError ? (
        <WorkspacePlaceholder
          title="Couldn't load this workspace"
          text="Something went wrong while loading your workspaces."
        >
          <Button variant="default" onClick={() => void refetch()}>
            Try again
          </Button>
        </WorkspacePlaceholder>
      ) : workspace ? (
        <WorkspaceView workspace={workspace} />
      ) : (
        <WorkspacePlaceholder
          title="Workspace not found"
          text="This workspace may have been deleted or it belongs to another account."
        >
          <Button component={Link} href="/" variant="default">
            Back to workspace
          </Button>
        </WorkspacePlaceholder>
      )}
    </AppLayout>
  );
}
