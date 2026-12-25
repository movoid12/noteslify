import type { Metadata } from 'next';
import NotePage from '~/components/pages/note-page';

export const metadata: Metadata = {
  title: 'Note',
  description: 'Read a note in Noteslify.',
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <NotePage noteId={id} />;
}
