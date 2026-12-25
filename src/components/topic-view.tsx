'use client';

import { Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconPlus,
} from '@tabler/icons-react';
import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import NoteEditor from '~/components/note-editor';
import NoteList from '~/components/note-list';
import { useNotes } from '~/hooks/use-notes';
import { useTopics } from '~/hooks/use-topics';
import { workspaceHref } from '~/lib/search-params';
import type { Note, Topic } from '~/types/workspace';
import classes from './topic-view.module.css';

export default function TopicView({ topic }: { topic: Topic }) {
  const notesQuery = useNotes(topic.id);
  const notes = notesQuery.data ?? [];
  const { data: topicsData } = useTopics();
  const availableTopics = topicsData?.length ? topicsData : [topic];
  const [noteToEdit, setNoteToEdit] = useState<Note | null>(null);
  const [noteModalOpened, { open: openNoteModal, close: closeNoteModal }] =
    useDisclosure(false);
  const selectedWorkspaceHref = workspaceHref(topic.id);

  const openCreateNote = () => {
    setNoteToEdit(null);
    openNoteModal();
  };

  const openEditNote = (note: Note) => {
    setNoteToEdit(note);
    openNoteModal();
  };

  return (
    <div className={classes.page}>
      <div className={classes.topBar}>
        <Button
          component={Link}
          href="/"
          variant="default"
          size="sm"
          leftSection={<IconArrowLeft size={15} />}
        >
          Workspace
        </Button>
        <Button component={Link} href={selectedWorkspaceHref} size="sm">
          Open in workspace
        </Button>
      </div>

      <header>
        <p className={classes.kicker}>Workspace</p>
        <h1 className={classes.title}>{topic.title}</h1>
        <p className={classes.subtitle}>
          {topic.noteCount} {topic.noteCount === 1 ? 'note' : 'notes'} in this
          workspace.
        </p>
      </header>

      <section className={classes.notes} aria-label={`Notes in ${topic.title}`}>
        <NoteList
          notes={notes}
          isPending={notesQuery.isPending}
          isError={notesQuery.isError}
          errorMessage={notesQuery.error?.message}
          onRetry={() => void notesQuery.refetch()}
          onEditNote={openEditNote}
          emptyTitle={`No notes in ${topic.title} yet`}
          emptyText="Write a note and it will appear here, filed under this workspace."
          emptyAction={
            <Button
              variant="default"
              size="sm"
              leftSection={<IconPlus size={15} />}
              onClick={openCreateNote}
            >
              Write a note
            </Button>
          }
        />
      </section>

      <NoteEditor
        opened={noteModalOpened}
        onClose={closeNoteModal}
        topics={availableTopics}
        selectedTopicId={noteToEdit?.topicId ?? topic.id}
        note={noteToEdit}
      />
    </div>
  );
}

export function TopicPlaceholder({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className={classes.page}>
      <div className={classes.missing} role="alert">
        <span className={classes.missingIcon} aria-hidden="true">
          <IconAlertTriangle size={19} />
        </span>
        <h1 className={classes.missingTitle}>{title}</h1>
        <p className={classes.missingText}>{text}</p>
        {children ? (
          <div className={classes.missingAction}>{children}</div>
        ) : null}
      </div>
    </div>
  );
}
