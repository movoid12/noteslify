import type { Metadata } from 'next';
import TopicPage from '~/components/pages/topic-page';

export const metadata: Metadata = {
  title: 'Workspace',
  description: 'Browse notes by workspace in Noteslify.',
};

export default async function Page({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  return <TopicPage topic={topic} />;
}
