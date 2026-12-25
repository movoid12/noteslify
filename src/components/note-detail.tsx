'use client';

import { Button } from '@mantine/core';
import { IconAlertTriangle, IconHash } from '@tabler/icons-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import BackButton from '~/components/buttons/back-button';
import type { Note } from '~/types/workspace';
import { useMarkdownComponents } from '~/utils/markdown-config';
import classes from './note-detail.module.css';

dayjs.extend(relativeTime);

export function NoteDetail({ note }: { note: Note }) {
  const markdownComponents = useMarkdownComponents();
  const topicHref = `/?topic=${encodeURIComponent(note.topicId)}`;

  const updatedLabel = note.updatedAt
    ? `Updated ${dayjs(note.updatedAt).fromNow()}`
    : 'Update date unknown';
  const createdLabel = note.createdAt
    ? `Created ${dayjs(note.createdAt).format('MMM D, YYYY')}`
    : 'Creation date unknown';

  return (
    <article className={classes.page}>
      <div className={classes.topBar}>
        <BackButton href={topicHref} label="Back to notes" />
        <Link href={topicHref} className={classes.topicBadge}>
          <IconHash size={12} aria-hidden="true" />
          {note.topicTitle}
        </Link>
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
