import type { Metadata } from 'next';
import WorkspacePage from '~/components/pages/workspace-page';

export const metadata: Metadata = {
  title: 'Workspace',
  description: 'Browse notes by workspace in Noteslify.',
};

export default async function Page({
  params,
}: {
  params: Promise<{ workspace: string }>;
}) {
  const { workspace } = await params;
  return <WorkspacePage workspace={workspace} />;
}
