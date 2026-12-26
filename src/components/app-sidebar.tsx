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
import { useTopicActions, useTopics } from '~/hooks/use-topics';
import { getActionErrorMessage } from '~/lib/action-errors';
import { topicIdParser, workspaceHref } from '~/lib/search-params';
import type { Topic } from '~/types/workspace';
import classes from './app-sidebar.module.css';

const tones = ['mint', 'peach', 'butter', 'sage'] as const;

function TopicsSkeleton() {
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
  const { data: topics = [], isPending, isError, refetch } = useTopics();
  const { createTopic, updateTopic, deleteTopic } = useTopicActions();

  const [rawTopicParam] = useQueryState('topic', topicIdParser);
  const matchedTopic = rawTopicParam
    ? topics.find(
        (topic) =>
          topic.id === rawTopicParam ||
          topic.title.toLowerCase() === rawTopicParam.toLowerCase(),
      )
    : undefined;
  const selectedTopicId = rawTopicParam
    ? (matchedTopic?.id ?? rawTopicParam)
    : null;

  const totalNotes = topics.reduce((sum, topic) => sum + topic.noteCount, 0);

  const [newTopic, setNewTopic] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const [topicToRename, setTopicToRename] = useState<Topic | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);

  const [topicToDelete, setTopicToDelete] = useState<Topic | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = newTopic.trim();

    if (!title) {
      setCreateError('Enter a workspace name.');
      return;
    }

    setCreateError(null);
    createTopic.mutate(
      { title },
      {
        onSuccess: (created) => {
          setNewTopic('');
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

  const openRename = (topic: Topic) => {
    setTopicToRename(topic);
    setRenameValue(topic.title);
    setRenameError(null);
  };

  const closeRename = () => {
    if (updateTopic.isPending) {
      return;
    }
    setTopicToRename(null);
    setRenameError(null);
  };

  const handleRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!topicToRename) {
      return;
    }

    const title = renameValue.trim();
    if (!title) {
      setRenameError('Enter a workspace name.');
      return;
    }

    setRenameError(null);
    updateTopic.mutate(
      { id: topicToRename.id, title },
      {
        onSuccess: () => {
          setTopicToRename(null);
        },
        onError: (error) => {
          setRenameError(
            getActionErrorMessage(error, 'Could not rename the workspace.'),
          );
        },
      },
    );
  };

  const openDelete = (topic: Topic) => {
    setTopicToDelete(topic);
    setDeleteError(null);
  };

  const closeDelete = () => {
    if (deleteTopic.isPending) {
      return;
    }
    setTopicToDelete(null);
    setDeleteError(null);
  };

  const confirmDelete = () => {
    if (!topicToDelete) {
      return;
    }

    const deletedId = topicToDelete.id;
    setDeleteError(null);
    deleteTopic.mutate(
      { id: deletedId },
      {
        onSuccess: () => {
          setTopicToDelete(null);
          if (selectedTopicId === deletedId) {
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
            className={`${classes.navItem} ${selectedTopicId ? '' : classes.navItemActive}`}
            aria-current={selectedTopicId ? undefined : 'page'}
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
            <label htmlFor="new-topic" className="visually-hidden">
              New workspace name
            </label>
            <Input
              id="new-topic"
              value={newTopic}
              onChange={(event) => {
                setNewTopic(event.currentTarget.value);
                if (createError) {
                  setCreateError(null);
                }
              }}
              placeholder="Add a workspace..."
              maxLength={80}
              aria-invalid={createError ? true : undefined}
              aria-describedby={createError ? 'new-topic-error' : undefined}
              className={classes.addInput}
            />
            <Button
              type="submit"
              variant="default"
              leftSection={<IconPlus size={15} />}
              loading={createTopic.isPending}
              className={classes.addButton}
            >
              Add
            </Button>
          </form>
          {createError ? (
            <Text
              id="new-topic-error"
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
              {topics.length}
            </Text>
          </div>

          {isPending ? <TopicsSkeleton /> : null}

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

          {!(isPending || isError) && topics.length === 0 ? (
            <Text size="xs" c="dimmed" className={classes.emptyTopics}>
              No workspaces yet. Add one above to start organizing your notes.
            </Text>
          ) : null}

          {!(isPending || isError) && topics.length > 0 ? (
            <ul className={classes.topicList}>
              {topics.map((topic, index) => {
                const active = selectedTopicId === topic.id;

                return (
                  <li key={topic.id} className={classes.topicRow}>
                    <Link
                      href={workspaceHref(topic.id)}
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
                      <span className={classes.navLabel}>{topic.title}</span>
                      <span className={classes.count}>{topic.noteCount}</span>
                    </Link>
                    <Menu position="bottom-end" width={170} withinPortal>
                      <Menu.Target>
                        <ActionIcon
                          className={classes.topicMenu}
                          variant="subtle"
                          color="gray"
                          size={32}
                          aria-label={`Manage workspace ${topic.title}`}
                        >
                          <IconDots size={16} />
                        </ActionIcon>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Item
                          leftSection={<IconPencil size={15} />}
                          onClick={() => openRename(topic)}
                        >
                          Rename
                        </Menu.Item>
                        <Menu.Item
                          color="red"
                          leftSection={<IconTrash size={15} />}
                          onClick={() => openDelete(topic)}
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
        opened={Boolean(topicToRename)}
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
                disabled={updateTopic.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" loading={updateTopic.isPending}>
                Save changes
              </Button>
            </div>
          </Stack>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(topicToDelete)}
        onClose={closeDelete}
        title="Delete workspace"
        confirmAction={confirmDelete}
        cancelAction={closeDelete}
        loading={deleteTopic.isPending}
        error={deleteError}
        confirmLabel="Delete workspace"
        message={
          topicToDelete
            ? `Delete “${topicToDelete.title}”? ${
                topicToDelete.noteCount > 0
                  ? `This will also delete ${topicToDelete.noteCount} ${
                      topicToDelete.noteCount === 1 ? 'note' : 'notes'
                    }. `
                  : ''
              }This cannot be undone.`
            : ''
        }
      />
    </>
  );
}
