import Head from 'next/head';
import { useRouter } from 'next/router';
import AppLayout from '~/components/layouts/app-layout';
import LandingScreen from '~/components/layouts/landing-screen';
import { NoteDetail, NoteNotFound } from '~/components/note-detail';
import { NotePageSkeleton } from '~/components/ui/loading-state';
import { useAppSession } from '~/hooks/use-app-session';
import { useMounted } from '~/hooks/use-mounted';
import { useNote } from '~/hooks/use-notes';

export default function NotePage() {
  const router = useRouter();
  const mounted = useMounted();
  const { user, isPending } = useAppSession();

  const rawId = router.query.id;
  const noteId = Array.isArray(rawId) ? rawId[0] : rawId;
  const noteQuery = useNote(noteId);
  const note = noteQuery.data;

  return (
    <>
      <Head>
        <title>{note ? `${note.title} — Noteslify` : 'Note — Noteslify'}</title>
        <meta name="description" content="Read a note in Noteslify." />
      </Head>
      {!mounted || isPending ? (
        <AppLayout>
          <NotePageSkeleton />
        </AppLayout>
      ) : user ? (
        <AppLayout withNavbar>
          {noteQuery.isPending ? (
            <NotePageSkeleton />
          ) : noteQuery.isError || !note ? (
            <NoteNotFound />
          ) : (
            <NoteDetail note={note} />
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
