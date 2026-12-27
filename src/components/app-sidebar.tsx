'use client';

import {
  ActionIcon,
  Button,
  Input,
  Menu,
  Modal,
  Skeleton,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import {
  IconDots,
  IconHash,
  IconInbox,
  IconPencil,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryState } from 'nuqs';
import { type FormEvent, useState } from 'react';
import ConfirmModal from '~/components/modals/confirm-modal';
import { useWorkspaceActions, useWorkspaces } from '~/hooks/use-workspaces';
import { getActionErrorMessage } from '~/lib/action-errors';
import { workspaceHref, workspaceIdParser } from '~/lib/search-params';
import type { Workspace } from '~/types/workspace';
import classes from './app-sidebar.module.css';

const tones = ['mint', 'peach', 'butter', 'sage'] as const;

function WorkspacesSkeleton() {
  return (
    <Stack gap={6} px={10} py={4} aria-hidden="true">
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} height={30} radius="md" />
      ))}
    </Stack>
  );
}

export default function AppSidebar({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const {
    data: workspaces = [],
    isPending,
    isError,
    refetch,
  } = useWorkspaces();
  const { createWorkspace, updateWorkspace, deleteWorkspace } =
    useWorkspaceActions();

  const [rawWorkspaceParam] = useQueryState('workspace', workspaceIdParser);
  const matchedWorkspace = rawWorkspaceParam
    ? workspaces.find(
        (workspace) =>
          workspace.id === rawWorkspaceParam ||
          workspace.title.toLowerCase() === rawWorkspaceParam.toLowerCase(),
      )
    : undefined;
  const selectedWorkspaceId = rawWorkspaceParam
    ? (matchedWorkspace?.id ?? rawWorkspaceParam)
    : null;

  const totalNotes = workspaces.reduce(
    (sum, workspace) => sum + workspace.noteCount,
    0,
  );

  const [newWorkspace, setNewWorkspace] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const [workspaceToRename, setWorkspaceToRename] = useState<Workspace | null>(
    null,
  );
  const [renameValue, setRenameValue] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);

  const [workspaceToDelete, setWorkspaceToDelete] = useState<Workspace | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = newWorkspace.trim();

    if (!title) {
      setCreateError('Enter a workspace name.');
      return;
    }

    setCreateError(null);
    createWorkspace.mutate(
      { title },
      {
        onSuccess: (created) => {
          setNewWorkspace('');
          if (created) {
            void router.push(workspaceHref(created.id));
          }
          onNavigate?.();
        },
        onError: (error) => {
          setCreateError(
            getActionErrorMessage(error, 'Could not create the workspace.'),
          );
        },
      },
    );
  };

  const openRename = (workspace: Workspace) => {
    setWorkspaceToRename(workspace);
    setRenameValue(workspace.title);
    setRenameError(null);
  };

  const closeRename = () => {
    if (updateWorkspace.isPending) {
      return;
    }
    setWorkspaceToRename(null);
    setRenameError(null);
  };

  const handleRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!workspaceToRename) {
      return;
    }

    const title = renameValue.trim();
    if (!title) {
      setRenameError('Enter a workspace name.');
      return;
    }

    setRenameError(null);
    updateWorkspace.mutate(
      { id: workspaceToRename.id, title },
      {
        onSuccess: () => {
          setWorkspaceToRename(null);
        },
        onError: (error) => {
          setRenameError(
            getActionErrorMessage(error, 'Could not rename the workspace.'),
          );
        },
      },
    );
  };

  const openDelete = (workspace: Workspace) => {
    setWorkspaceToDelete(workspace);
    setDeleteError(null);
  };

  const closeDelete = () => {
    if (deleteWorkspace.isPending) {
      return;
    }
    setWorkspaceToDelete(null);
    setDeleteError(null);
  };

  const confirmDelete = () => {
    if (!workspaceToDelete) {
      return;
    }

    const deletedId = workspaceToDelete.id;
    setDeleteError(null);
    deleteWorkspace.mutate(
      { id: deletedId },
      {
        onSuccess: () => {
          setWorkspaceToDelete(null);
          if (selectedWorkspaceId === deletedId) {
            void router.push('/');
          }
        },
        onError: (error) => {
          setDeleteError(
            getActionErrorMessage(error, 'Could not delete the workspace.'),
          );
        },
      },
    );
  };

  return (
    <>
      <div className={classes.sidebar}>
        <div className={classes.section}>
          <Link
            href="/"
            className={`${classes.navItem} ${selectedWorkspaceId ? '' : classes.navItemActive}`}
            aria-current={selectedWorkspaceId ? undefined : 'page'}
            onClick={onNavigate}
          >
            <span
              className={classes.navIcon}
              data-tone="mint"
              aria-hidden="true"
            >
              <IconInbox size={17} />
            </span>
            <span className={classes.navLabel}>All notes</span>
            <span className={classes.count}>{totalNotes}</span>
          </Link>
        </div>

        <div className={classes.section}>
          <form className={classes.addForm} onSubmit={handleCreate} noValidate>
            <label htmlFor="new-workspace" className="visually-hidden">
              New workspace name
            </label>
            <Input
              id="new-workspace"
              value={newWorkspace}
              onChange={(event) => {
                setNewWorkspace(event.currentTarget.value);
                if (createError) {
                  setCreateError(null);
                }
              }}
              placeholder="Add a workspace..."
              maxLength={80}
              aria-invalid={createError ? true : undefined}
              aria-describedby={createError ? 'new-workspace-error' : undefined}
              className={classes.addInput}
            />
            <Button
              type="submit"
              variant="default"
              leftSection={<IconPlus size={15} />}
              loading={createWorkspace.isPending}
              className={classes.addButton}
            >
              Add
            </Button>
          </form>
          {createError ? (
            <Text
              id="new-workspace-error"
              role="alert"
              size="xs"
              c="red"
              mt={6}
              px={10}
            >
              {createError}
            </Text>
          ) : null}

          <div className={classes.sectionHeader}>
            <h2 className={classes.sectionTitle}>Workspaces</h2>
            <Text size="xs" c="dimmed">
              {workspaces.length}
            </Text>
          </div>

          {isPending ? <WorkspacesSkeleton /> : null}

          {isError ? (
            <div className={classes.inlineError} role="alert">
              <Text size="xs" c="dimmed">
                Couldn&apos;t load workspaces.
              </Text>
              <Button
                size="xs"
                variant="default"
                onClick={() => void refetch()}
              >
                Retry
              </Button>
            </div>
          ) : null}

          {!(isPending || isError) && workspaces.length === 0 ? (
            <Text size="xs" c="dimmed" className={classes.emptyWorkspaces}>
              No workspaces yet. Add one above to start organizing your notes.
            </Text>
          ) : null}

          {!(isPending || isError) && workspaces.length > 0 ? (
            <ul className={classes.workspaceList}>
              {workspaces.map((workspace, index) => {
                const active = selectedWorkspaceId === workspace.id;

                return (
                  <li key={workspace.id} className={classes.workspaceRow}>
                    <Link
                      href={workspaceHref(workspace.id)}
                      className={`${classes.navItem} ${active ? classes.navItemActive : ''}`}
                      aria-current={active ? 'page' : undefined}
                      onClick={onNavigate}
                    >
                      <span
                        className={classes.navIcon}
                        data-tone={tones[index % tones.length]}
                        aria-hidden="true"
                      >
                        <IconHash size={16} />
                      </span>
                      <span className={classes.navLabel}>
                        {workspace.title}
                      </span>
                      <span className={classes.count}>
                        {workspace.noteCount}
                      </span>
                    </Link>
                    <Menu position="bottom-end" width={170} withinPortal>
                      <Menu.Target>
                        <ActionIcon
                          className={classes.workspaceMenu}
                          variant="subtle"
                          color="gray"
                          size={32}
                          aria-label={`Manage workspace ${workspace.title}`}
                        >
                          <IconDots size={16} />
                        </ActionIcon>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Item
                          leftSection={<IconPencil size={15} />}
                          onClick={() => openRename(workspace)}
                        >
                          Rename
                        </Menu.Item>
                        <Menu.Item
                          color="red"
                          leftSection={<IconTrash size={15} />}
                          onClick={() => openDelete(workspace)}
                        >
                          Delete
                        </Menu.Item>
                      </Menu.Dropdown>
                    </Menu>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>

      <Modal
        opened={Boolean(workspaceToRename)}
        onClose={closeRename}
        title="Rename workspace"
        size="md"
        centered
        radius="md"
        padding="lg"
      >
        <form onSubmit={handleRename} noValidate>
          <Stack gap="lg">
            <TextInput
              label="Workspace name"
              value={renameValue}
              onChange={(event) => {
                setRenameValue(event.currentTarget.value);
                if (renameError) {
                  setRenameError(null);
                }
              }}
              error={renameError}
              maxLength={80}
              required
              autoFocus
              className={classes.field}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
              }}
            >
              <Button
                variant="default"
                onClick={closeRename}
                disabled={updateWorkspace.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" loading={updateWorkspace.isPending}>
                Save changes
              </Button>
            </div>
          </Stack>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(workspaceToDelete)}
        onClose={closeDelete}
        title="Delete workspace"
        confirmAction={confirmDelete}
        cancelAction={closeDelete}
        loading={deleteWorkspace.isPending}
        error={deleteError}
        confirmLabel="Delete workspace"
        message={
          workspaceToDelete
            ? `Delete “${workspaceToDelete.title}”? ${
                workspaceToDelete.noteCount > 0
                  ? `This will also delete ${workspaceToDelete.noteCount} ${
                      workspaceToDelete.noteCount === 1 ? 'note' : 'notes'
                    }. `
                  : ''
              }This cannot be undone.`
            : ''
        }
      />
    </>
  );
}
