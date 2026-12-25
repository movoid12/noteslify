import { Button } from '@mantine/core';
import { IconAlertTriangle, IconNotes } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import NoteCard from '~/components/note-card';
import type { Note } from '~/types/workspace';
import classes from './note-list.module.css';

const skeletons = [0, 1, 2, 4];

export default function NoteList({
  notes,
  isPending,
  isError,
  errorMessage,
  onRetry,
  onEditNote,
  emptyTitle,
  emptyText,
  emptyAction,
}: {
  notes: Note[];
  isPending: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onEditNote?: (note: Note) => void;
  emptyTitle: string;
  emptyText: string;
  emptyAction?: ReactNode;
}) {
  if (isPending) {
    return (
      <div role="status" aria-live="polite">
        <span className="visually-hidden">Loading notes...</span>
        <div className={classes.grid} aria-hidden="true">
          {skeletons.map((item) => (
            <div key={item} className={classes.skeletonCard} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={classes.state} role="alert">
        <span
          className={classes.stateIcon}
          data-tone="peach"
          aria-hidden="true"
        >
          <IconAlertTriangle size={19} />
        </span>
        <h3 className={classes.stateTitle}>Couldn&apos;t load notes</h3>
        <p className={classes.stateText}>
          {errorMessage || 'Something went wrong while fetching your notes.'}
        </p>
        {onRetry ? (
          <Button
            variant="default"
            size="sm"
            onClick={onRetry}
            className={classes.stateAction}
          >
            Try again
          </Button>
        ) : null}
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className={classes.state}>
        <span className={classes.stateIcon} data-tone="mint" aria-hidden="true">
          <IconNotes size={19} />
        </span>
        <h3 className={classes.stateTitle}>{emptyTitle}</h3>
        <p className={classes.stateText}>{emptyText}</p>
        {emptyAction ? (
          <div className={classes.stateAction}>{emptyAction}</div>
        ) : null}
      </div>
    );
  }

  return (
    <ul className={classes.grid} aria-label="Notes">
      {notes.map((note) => (
        <li key={note.id}>
          <NoteCard note={note} onEdit={onEditNote} />
        </li>
      ))}
    </ul>
  );
}
