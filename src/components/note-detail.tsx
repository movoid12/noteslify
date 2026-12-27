'use client';

import { Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertTriangle, IconHash, IconPencil } from '@tabler/icons-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import BackButton from '~/components/buttons/back-button';
import NoteEditor from '~/components/note-editor';
import { useWorkspaces } from '~/hooks/use-workspaces';
import { workspaceHref } from '~/lib/search-params';
import type { Note } from '~/types/workspace';
import { useMarkdownComponents } from '~/utils/markdown-config';
import classes from './note-detail.module.css';

dayjs.extend(relativeTime);

export function NoteDetail({ note }: { note: Note }) {
  const router = useRouter();
  const markdownComponents = useMarkdownComponents();
  const { data: workspacesData } = useWorkspaces();
  const [editOpened, { open: openEdit, close: closeEdit }] =
    useDisclosure(false);
  const workspaceLink = workspaceHref(note.workspaceId);
  const workspaces = workspacesData?.some(
    (workspace) => workspace.id === note.workspaceId,
  )
    ? workspacesData
    : [
        { id: note.workspaceId, title: note.workspaceTitle },
        ...(workspacesData ?? []),
      ];

  const handleSaved = (savedNote: Note) => {
    if (savedNote.workspaceId !== note.workspaceId) {
      void router.replace(
        `/workspaces/${encodeURIComponent(savedNote.workspaceTitle || 'notes')}/notes/${savedNote.id}`,
      );
    }
  };

  const updatedLabel = note.updatedAt
    ? `Updated ${dayjs(note.updatedAt).fromNow()}`
    : 'Update date unknown';
  const createdLabel = note.createdAt
    ? `Created ${dayjs(note.createdAt).format('MMM D, YYYY')}`
    : 'Creation date unknown';

  return (
    <>
      <article className={classes.page}>
        <div className={classes.topBar}>
          <BackButton href={workspaceLink} label="Back to notes" />
          <div className={classes.topActions}>
            <Link href={workspaceLink} className={classes.workspaceBadge}>
              <IconHash size={12} aria-hidden="true" />
              {note.workspaceTitle}
            </Link>
            <Button
              size="sm"
              leftSection={<IconPencil size={15} />}
              onClick={openEdit}
            >
              Edit note
            </Button>
          </div>
        </div>

        <header>
          <p className={classes.kicker}>Note</p>
          <h1 className={classes.title}>{note.title}</h1>
          <p className={classes.meta}>
            {updatedLabel} · {createdLabel}
          </p>
        </header>

        <div className={classes.divider} />

        {note.content.trim() ? (
          <div className="prose">
            <ReactMarkdown
              components={markdownComponents}
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, rehypeSanitize]}
            >
              {note.content}
            </ReactMarkdown>
          </div>
        ) : (
          <p className={classes.empty}>
            This note does not have any content yet.
          </p>
        )}
      </article>

      <NoteEditor
        opened={editOpened}
        onClose={closeEdit}
        workspaces={workspaces}
        selectedWorkspaceId={note.workspaceId}
        note={note}
        onSaved={handleSaved}
      />
    </>
  );
}

export function NoteNotFound() {
  return (
    <div className={classes.page}>
      <div className={classes.missing} role="alert">
        <span className={classes.missingIcon} aria-hidden="true">
          <IconAlertTriangle size={19} />
        </span>
        <h1 className={classes.missingTitle}>Note not found</h1>
        <p className={classes.missingText}>
          This note may have been deleted or it belongs to another account.
        </p>
        <Button
          component={Link}
          href="/"
          variant="default"
          className={classes.missingAction}
        >
          Back to workspace
        </Button>
      </div>
    </div>
  );
}
