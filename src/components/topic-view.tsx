'use client';

import { Button } from '@mantine/core';
import { IconAlertTriangle, IconArrowLeft } from '@tabler/icons-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import NoteList from '~/components/note-list';
import { useNotes } from '~/hooks/use-notes';
import type { Topic } from '~/types/workspace';
import classes from './topic-view.module.css';

export default function TopicView({ topic }: { topic: Topic }) {
  const notesQuery = useNotes(topic.id);
  const notes = notesQuery.data ?? [];
  const workspaceHref = `/?topic=${encodeURIComponent(topic.id)}`;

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
        <Button component={Link} href={workspaceHref} size="sm">
          Open in workspace
        </Button>
      </div>

      <header>
        <p className={classes.kicker}>Topic</p>
        <h1 className={classes.title}>{topic.title}</h1>
        <p className={classes.subtitle}>
          {topic.noteCount} {topic.noteCount === 1 ? 'note' : 'notes'} in this
          topic.
        </p>
      </header>

      <section className={classes.notes} aria-label={`Notes in ${topic.title}`}>
        <NoteList
          notes={notes}
          isPending={notesQuery.isPending}
          isError={notesQuery.isError}
          errorMessage={notesQuery.error?.message}
          onRetry={() => void notesQuery.refetch()}
          emptyTitle={`No notes in ${topic.title} yet`}
          emptyText="Add a note from the workspace and choose this topic."
          emptyAction={
            <Button
              component={Link}
              href={`${workspaceHref}#new-note`}
              variant="default"
              size="sm"
            >
              Write a note
            </Button>
          }
        />
      </section>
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
