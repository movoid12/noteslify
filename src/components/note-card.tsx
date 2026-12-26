'use client';

import { ActionIcon, Tooltip } from '@mantine/core';
import {
  IconClock,
  IconHash,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Link from 'next/link';
import { useState } from 'react';
import ConfirmModal from '~/components/modals/confirm-modal';
import { useNoteActions } from '~/hooks/use-notes';
import { getActionErrorMessage } from '~/lib/action-errors';
import type { Note } from '~/types/workspace';
import classes from './note-card.module.css';

dayjs.extend(relativeTime);

const noteHref = (note: Note) =>
  `/workspaces/${encodeURIComponent(note.workspaceTitle || 'notes')}/notes/${note.id}`;

function getExcerpt(content: string) {
  const text = content
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) {
    return 'No preview available.';
  }

  return text.length > 140 ? `${text.slice(0, 137).trimEnd()}...` : text;
}

export default function NoteCard({
  note,
  onEdit,
}: {
  note: Note;
  onEdit?: (note: Note) => void;
}) {
  const { deleteNote } = useNoteActions();
  const [isModalOpen, setModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const closeDelete = () => {
    if (deleteNote.isPending) {
      return;
    }
    setModalOpen(false);
    setDeleteError(null);
  };

  const confirmDelete = () => {
    setDeleteError(null);
    deleteNote.mutate(
      { id: note.id },
      {
        onSuccess: () => {
          setModalOpen(false);
        },
        onError: (error) => {
          setDeleteError(
            getActionErrorMessage(error, 'Could not delete the note.'),
          );
        },
      },
    );
  };

  const updatedLabel = note.updatedAt
    ? dayjs(note.updatedAt).fromNow()
    : 'Unknown date';
  const updatedExact = note.updatedAt
    ? dayjs(note.updatedAt).format('MMM D, YYYY [at] h:mm A')
    : 'Unknown date';

  return (
    <>
      <article className={classes.card}>
        <div className={classes.top}>
          <Link href={noteHref(note)} className={classes.titleLink}>
            <h3 className={classes.title}>{note.title}</h3>
          </Link>
          <div className={classes.actions}>
            {onEdit ? (
              <ActionIcon
                className={classes.actionButton}
                variant="subtle"
                color="gray"
                size={36}
                aria-label={`Edit note ${note.title}`}
                onClick={() => onEdit(note)}
              >
                <IconPencil size={16} />
              </ActionIcon>
            ) : null}
            <ActionIcon
              className={`${classes.actionButton} ${classes.deleteButton}`}
              variant="subtle"
              color="gray"
              size={36}
              aria-label={`Delete note ${note.title}`}
              onClick={() => setModalOpen(true)}
            >
              <IconTrash size={16} />
            </ActionIcon>
          </div>
        </div>

        <p className={classes.excerpt}>{getExcerpt(note.content)}</p>

        <div className={classes.meta}>
          <div className={classes.metaLeft}>
            <span className={classes.workspaceBadge}>
              <IconHash size={12} aria-hidden="true" />
              {note.workspaceTitle}
            </span>
            <Tooltip
              label={updatedExact}
              position="bottom-start"
              openDelay={250}
            >
              <span className={classes.time}>
                <IconClock size={13} aria-hidden="true" />
                Updated {updatedLabel}
              </span>
            </Tooltip>
          </div>
        </div>
      </article>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={closeDelete}
        title="Delete note"
        confirmAction={confirmDelete}
        cancelAction={closeDelete}
        loading={deleteNote.isPending}
        error={deleteError}
        confirmLabel="Delete note"
        message={`Delete “${note.title}”? This cannot be undone.`}
      />
    </>
  );
}
