'use client';

import { ActionIcon, Button, Paper, Skeleton, TextInput } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconFolder, IconPlus, IconSearch, IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useQueryState } from 'nuqs';
import { useDeferredValue, useMemo, useState } from 'react';
import NoteEditor from '~/components/note-editor';
import NoteList from '~/components/note-list';
import { useNotes } from '~/hooks/use-notes';
import { useWorkspaces } from '~/hooks/use-workspaces';
import { noteSearchParser } from '~/lib/search-params';
import type { Note } from '~/types/workspace';
import classes from './workspace-home.module.css';

dayjs.extend(relativeTime);

export default function WorkspaceHome({
  selectedWorkspaceId,
}: {
  selectedWorkspaceId: string | null;
}) {
  const { data: workspacesData, isPending: workspacesPending } =
    useWorkspaces();
  const workspaces = workspacesData ?? [];

  const selectedWorkspace = selectedWorkspaceId
    ? workspaces.find((workspace) => workspace.id === selectedWorkspaceId)
    : undefined;

  // If the query string names a workspace that does not exist, fall back to all
  // notes instead of leaving the view stuck on an empty result.
  const effectiveWorkspaceId = selectedWorkspaceId
    ? (selectedWorkspace?.id ??
      (workspacesPending ? selectedWorkspaceId : undefined))
    : undefined;

  const notesQuery = useNotes(effectiveWorkspaceId);
  const notes = notesQuery.data ?? [];

  const [search, setSearch] = useQueryState(
    'search',
    noteSearchParser.withOptions({
      shallow: true,
      history: 'replace',
    }),
  );
  const [noteToEdit, setNoteToEdit] = useState<Note | null>(null);
  const [noteModalOpened, { open: openNoteModal, close: closeNoteModal }] =
    useDisclosure(false);
  const deferredSearch = useDeferredValue(search);

  const openCreateNote = () => {
    setNoteToEdit(null);
    openNoteModal();
  };

  const openEditNote = (note: Note) => {
    setNoteToEdit(note);
    openNoteModal();
  };
  const normalizedSearch = deferredSearch.trim().toLowerCase();
  const hasSearch = normalizedSearch.length > 0;

  const filteredNotes = useMemo(() => {
    if (!normalizedSearch) {
      return notes;
    }

    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(normalizedSearch) ||
        note.content.toLowerCase().includes(normalizedSearch),
    );
  }, [notes, normalizedSearch]);

  const totalNotes = workspaces.reduce(
    (sum, workspace) => sum + workspace.noteCount,
    0,
  );
  const latestNote = notes[0];

  const countLabel = notesQuery.isPending
    ? 'Loading your notes...'
    : hasSearch
      ? `${filteredNotes.length} of ${notes.length} ${
          notes.length === 1 ? 'note' : 'notes'
        }`
      : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`;

  const emptyTitle = hasSearch
    ? 'No notes found'
    : selectedWorkspace
      ? `No notes in ${selectedWorkspace.title} yet`
      : 'Your first note is waiting';

  const emptyText = hasSearch
    ? `No notes match “${deferredSearch.trim()}”. Try a different word or clear the search.`
    : selectedWorkspace
      ? 'Write a note and it will appear here, filed under this workspace.'
      : 'Start a new note and it will show up here for quick access.';

  const emptyAction = hasSearch ? (
    <Button variant="default" size="sm" onClick={() => setSearch('')}>
      Clear search
    </Button>
  ) : workspaces.length > 0 ? (
    <Button
      variant="default"
      size="sm"
      leftSection={<IconPlus size={15} />}
      onClick={openCreateNote}
    >
      Write a note
    </Button>
  ) : undefined;

  return (
    <div className={classes.page}>
      <header className={classes.header}>
        <div>
          <p className={classes.kicker}>Workspace</p>
          <h1 className={classes.title}>
            {selectedWorkspace ? selectedWorkspace.title : 'All notes'}
          </h1>
          <p className={classes.subtitle}>
            {selectedWorkspace
              ? `Everything filed under ${selectedWorkspace.title}.`
              : 'Everything you have written, in one calm place.'}
          </p>
        </div>
        {workspaces.length > 0 ? (
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={openCreateNote}
            className={classes.newNoteButton}
          >
            New note
          </Button>
        ) : null}
      </header>

      <section className={classes.stats} aria-label="Workspace summary">
        <div className={classes.stat} data-tone="mint">
          <span className={classes.statLabel}>Total notes</span>
          {workspacesPending ? (
            <Skeleton height={28} width={44} radius="sm" mt={4} />
          ) : (
            <span className={classes.statValue}>{totalNotes}</span>
          )}
          <span className={classes.statDetail}>across all workspaces</span>
        </div>
        <div className={classes.stat} data-tone="butter">
          <span className={classes.statLabel}>Workspaces</span>
          {workspacesPending ? (
            <Skeleton height={28} width={44} radius="sm" mt={4} />
          ) : (
            <span className={classes.statValue}>{workspaces.length}</span>
          )}
          <span className={classes.statDetail}>organizing your notes</span>
        </div>
        <div className={classes.stat} data-tone="peach">
          <span className={classes.statLabel}>Last updated</span>
          {notesQuery.isPending ? (
            <Skeleton height={28} width={84} radius="sm" mt={4} />
          ) : (
            <span className={classes.statValue}>
              {latestNote?.updatedAt
                ? dayjs(latestNote.updatedAt).fromNow()
                : 'No notes yet'}
            </span>
          )}
          <span className={classes.statDetail}>most recent change</span>
        </div>
      </section>

      {workspacesPending && workspaces.length === 0 ? (
        <div className={classes.composerRegion}>
          <Paper className={classes.composerPlaceholder} withBorder={false}>
            <Skeleton height={96} radius="md" />
          </Paper>
        </div>
      ) : workspaces.length === 0 ? (
        <div className={classes.composerRegion}>
          <Paper className={classes.emptyComposer} withBorder={false}>
            <span className={classes.emptyComposerIcon} aria-hidden="true">
              <IconFolder size={19} />
            </span>
            <div>
              <h2 className={classes.emptyComposerTitle}>
                Create a workspace first
              </h2>
              <p className={classes.emptyComposerText}>
                Notes live inside workspaces. Add your first workspace from the
                navigation menu, then start writing.
              </p>
            </div>
          </Paper>
        </div>
      ) : null}

      <section className={classes.notesSection} aria-labelledby="notes-heading">
        <div className={classes.notesHeader}>
          <div>
            <h2 id="notes-heading" className={classes.notesHeading}>
              {selectedWorkspace
                ? `Notes in ${selectedWorkspace.title}`
                : 'Recent notes'}
            </h2>
            <p className={classes.notesCount}>{countLabel}</p>
          </div>
          <TextInput
            type="search"
            value={search}
            onChange={(event) => void setSearch(event.currentTarget.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
            leftSection={<IconSearch size={15} />}
            rightSection={
              search ? (
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size={28}
                  onClick={() => void setSearch('')}
                  aria-label="Clear search"
                >
                  <IconX size={14} />
                </ActionIcon>
              ) : null
            }
            size="sm"
            radius="sm"
            className={classes.search}
          />
        </div>

        <NoteList
          notes={filteredNotes}
          isPending={notesQuery.isPending}
          isError={notesQuery.isError}
          errorMessage={notesQuery.error?.message}
          onRetry={() => void notesQuery.refetch()}
          onEditNote={openEditNote}
          emptyTitle={emptyTitle}
          emptyText={emptyText}
          emptyAction={emptyAction}
        />
      </section>

      <NoteEditor
        opened={noteModalOpened}
        onClose={closeNoteModal}
        workspaces={workspaces}
        selectedWorkspaceId={
          noteToEdit?.workspaceId ??
          selectedWorkspace?.id ??
          selectedWorkspaceId
        }
        note={noteToEdit}
      />
    </div>
  );
}
