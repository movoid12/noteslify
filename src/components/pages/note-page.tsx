'use client';

import { useEffect } from 'react';
import AppLayout from '~/components/layouts/app-layout';
import LandingScreen from '~/components/layouts/landing-screen';
import { NoteDetail, NoteNotFound } from '~/components/note-detail';
import { NotePageSkeleton } from '~/components/ui/loading-state';
import { useAppSession } from '~/hooks/use-app-session';
import { useMounted } from '~/hooks/use-mounted';
import { useNote } from '~/hooks/use-notes';

export default function NotePage({ noteId }: { noteId: string }) {
  const mounted = useMounted();
  const { user, isPending } = useAppSession();
  const noteQuery = useNote(noteId);
  const note = noteQuery.data;

  useEffect(() => {
    document.title = note ? `${note.title} — Noteslify` : 'Note — Noteslify';
  }, [note]);

  if (!mounted || isPending) {
    return (
      <AppLayout>
        <NotePageSkeleton />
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
      {noteQuery.isPending ? (
        <NotePageSkeleton />
      ) : noteQuery.isError || !note ? (
        <NoteNotFound />
      ) : (
        <NoteDetail note={note} />
      )}
    </AppLayout>
  );
}
