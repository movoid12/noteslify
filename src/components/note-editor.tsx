'use client';

import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import {
  Alert,
  Button,
  Group,
  Input,
  Modal,
  NativeSelect,
  Tabs,
  TextInput,
  useComputedColorScheme,
} from '@mantine/core';
import { isNotEmpty, isNotEmptyHTML, useForm } from '@mantine/form';
import {
  IconAlertTriangle,
  IconCheck,
  IconMarkdown,
  IconNotes,
  IconPencil,
  IconWriting,
} from '@tabler/icons-react';
import CodeMirror from '@uiw/react-codemirror';
import { useEffect, useId, useState } from 'react';
import NoteRichTextEditor from '~/components/note-rich-text-editor';
import { useNoteActions } from '~/hooks/use-notes';
import {
  getActionErrorMessage,
  getActionFieldErrors,
} from '~/lib/action-errors';
import type { Note, Workspace } from '~/types/workspace';
import classes from './note-editor.module.css';

type EditorMode = 'richtext' | 'markdown';

export type NoteEditorWorkspace = Pick<Workspace, 'id' | 'title'>;

type NoteFormValues = {
  title: string;
  workspaceId: string;
  content: string;
};

const NOTE_FORM_NAME = 'note-editor';

function getDefaultWorkspaceId(
  workspaces: NoteEditorWorkspace[],
  selectedWorkspaceId?: string | null,
) {
  if (
    selectedWorkspaceId &&
    workspaces.some((workspace) => workspace.id === selectedWorkspaceId)
  ) {
    return selectedWorkspaceId;
  }
  return workspaces[0]?.id ?? '';
}

function getInitialFormValues(
  note: Note | null | undefined,
  workspaces: NoteEditorWorkspace[],
  selectedWorkspaceId?: string | null,
): NoteFormValues {
  if (note) {
    return {
      title: note.title,
      workspaceId: note.workspaceId,
      content: note.content,
    };
  }

  return {
    title: '',
    workspaceId: getDefaultWorkspaceId(workspaces, selectedWorkspaceId),
    content: '',
  };
}

function getEditorMode(content: string): EditorMode {
  const trimmed = content.trimStart();
  if (!trimmed || trimmed.startsWith('<')) {
    return 'richtext';
  }
  return 'markdown';
}

export default function NoteEditor({
  opened,
  onClose,
  workspaces,
  selectedWorkspaceId,
  note,
  onSaved,
}: {
  opened: boolean;
  onClose: () => void;
  workspaces: NoteEditorWorkspace[];
  selectedWorkspaceId?: string | null;
  note?: Note | null;
  onSaved?: (note: Note) => void;
}) {
  const { createNote, updateNote } = useNoteActions();
  const colorScheme = useComputedColorScheme('light');
  const contentErrorId = useId();
  const isEditing = Boolean(note);

  const [content, setContent] = useState(
    () => getInitialFormValues(note, workspaces, selectedWorkspaceId).content,
  );
  const [mode, setMode] = useState<EditorMode>(() =>
    getEditorMode(
      getInitialFormValues(note, workspaces, selectedWorkspaceId).content,
    ),
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<NoteFormValues>({
    name: NOTE_FORM_NAME,
    initialValues: getInitialFormValues(note, workspaces, selectedWorkspaceId),
    validate: {
      title: isNotEmpty('Enter a note title.'),
      workspaceId: isNotEmpty('Choose a workspace for this note.'),
      content: isNotEmptyHTML('Write something in your note.'),
    },
  });

  const isSubmitting =
    form.submitting || createNote.isPending || updateNote.isPending;

  // Populate the form with the note being edited, or start fresh for a new one.
  useEffect(() => {
    if (!opened) {
      return;
    }

    const initialValues = getInitialFormValues(
      note,
      workspaces,
      selectedWorkspaceId,
    );
    form.setInitialValues(initialValues);
    form.setValues(initialValues);
    form.clearErrors();
    form.resetTouched();
    setContent(initialValues.content);
    setMode(getEditorMode(initialValues.content));
    setSubmitError(null);
  }, [opened, note?.id]);

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }
    onClose();
  };

  const handleReset = () => {
    const values = getInitialFormValues(note, workspaces, selectedWorkspaceId);
    form.setValues(values);
    form.clearErrors();
    form.resetTouched();
    setContent(values.content);
    setSubmitError(null);
    if (note) {
      setMode(getEditorMode(values.content));
    }
    form.focusInput('title');
  };

  const handleSubmit = form.onSubmit(
    async (values) => {
      setSubmitError(null);
      const noteInput = {
        workspaceId: values.workspaceId,
        title: values.title.trim(),
        content: values.content.trim(),
      };

      try {
        const savedNote = note
          ? await updateNote.mutateAsync({
              id: note.id,
              ...noteInput,
            })
          : await createNote.mutateAsync(noteInput);
        onSaved?.(savedNote);
        onClose();
      } catch (error) {
        const fieldErrors = getActionFieldErrors(error, [
          'title',
          'workspaceId',
          'content',
        ] as const);
        if (fieldErrors) {
          form.setErrors(fieldErrors);
          const [firstInvalidField] = Object.keys(fieldErrors);
          if (firstInvalidField) {
            form.focusInput(firstInvalidField);
          }
          return;
        }
        setSubmitError(
          getActionErrorMessage(
            error,
            'Could not save the note. Please try again.',
          ),
        );
      }
    },
    (errors) => {
      const [firstInvalidField] = Object.keys(errors);
      if (firstInvalidField) {
        form.focusInput(firstInvalidField);
      }
    },
  );

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      size="xl"
      closeOnClickOutside={!isSubmitting}
      closeOnEscape={!isSubmitting}
      withCloseButton={!isSubmitting}
      title={
        <div className={classes.headerMain}>
          <span className={classes.headerIcon} aria-hidden="true">
            {isEditing ? <IconPencil size={18} /> : <IconWriting size={18} />}
          </span>
          <div>
            <h2 className={classes.title}>
              {isEditing ? 'Edit note' : 'New note'}
            </h2>
            <p className={classes.subtitle}>
              {isEditing
                ? 'Update the title, workspace, or content of this note.'
                : 'Capture an idea now. You can always come back and refine it.'}
            </p>
          </div>
        </div>
      }
    >
      <form className={classes.form} onSubmit={handleSubmit} noValidate>
        {submitError ? (
          <Alert
            color="red"
            variant="light"
            radius="md"
            icon={<IconAlertTriangle size={16} />}
            role="alert"
          >
            {submitError}
          </Alert>
        ) : null}

        <TextInput
          {...form.getInputProps('title')}
          label="Title"
          placeholder="Give your note a short, clear title"
          withAsterisk
          required
          maxLength={200}
          autoComplete="off"
          data-autofocus
          className={classes.titleInput}
        />

        <NativeSelect
          {...form.getInputProps('workspaceId')}
          label="Workspace"
          description={
            isEditing
              ? 'Move this note to another workspace if needed.'
              : 'Choose where this note will live.'
          }
          data={workspaces.map((workspace) => ({
            value: workspace.id,
            label: workspace.title,
          }))}
          withAsterisk
          required
          className={classes.select}
        />

        <div>
          <div className={classes.contentLabelRow}>
            <Input.Label
              id="note-content-label"
              labelElement="div"
              required
              className={classes.contentLabel}
            >
              Content
            </Input.Label>
          </div>
          <Tabs
            value={mode}
            onChange={(value) => setMode(value as EditorMode)}
            unstyled
            keepMounted={false}
            aria-labelledby="note-content-label"
            classNames={{
              list: classes.tabsList,
              tab: classes.tab,
              panel: classes.panel,
            }}
          >
            <Tabs.List aria-label="Editor mode">
              <Tabs.Tab value="richtext" leftSection={<IconNotes size={14} />}>
                Rich text
              </Tabs.Tab>
              <Tabs.Tab
                value="markdown"
                leftSection={<IconMarkdown size={14} />}
              >
                Markdown
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="richtext">
              <NoteRichTextEditor
                value={content}
                onChange={(nextContent) => {
                  setContent(nextContent);
                  form.setFieldValue('content', nextContent);
                }}
                disabled={isSubmitting}
                hasError={Boolean(form.errors.content)}
                errorId={contentErrorId}
                dataPath={`${NOTE_FORM_NAME}-content`}
              />
            </Tabs.Panel>

            <Tabs.Panel value="markdown">
              <div
                className={classes.codeMirror}
                data-path={`${NOTE_FORM_NAME}-content`}
              >
                <CodeMirror
                  value={content}
                  editable={!isSubmitting}
                  theme={colorScheme === 'dark' ? 'dark' : 'light'}
                  width="100%"
                  height="300px"
                  basicSetup={{
                    lineNumbers: true,
                    foldGutter: true,
                    dropCursor: false,
                    allowMultipleSelections: false,
                    indentOnInput: true,
                    bracketMatching: true,
                    closeBrackets: true,
                    searchKeymap: true,
                  }}
                  extensions={[
                    markdown({
                      base: markdownLanguage,
                      codeLanguages: languages,
                    }),
                  ]}
                  onChange={(value: string) => {
                    setContent(value);
                    form.setFieldValue('content', value);
                  }}
                  placeholder="Write your markdown here..."
                />
              </div>
            </Tabs.Panel>
          </Tabs>
          {form.errors.content ? (
            <Input.Error id={contentErrorId} role="alert" mt={6}>
              {form.errors.content}
            </Input.Error>
          ) : null}
        </div>

        <div className={classes.actions}>
          <p className={classes.hint}>
            Rich text and Markdown share the same note.
          </p>
          <Group gap="sm" className={classes.actionsRight}>
            <Button
              type="button"
              variant="default"
              onClick={handleReset}
              disabled={isSubmitting}
            >
              {isEditing ? 'Reset' : 'Clear'}
            </Button>
            <Button
              type="submit"
              leftSection={<IconCheck size={16} />}
              loading={isSubmitting}
              className={classes.saveButton}
            >
              {isEditing ? 'Save changes' : 'Save note'}
            </Button>
          </Group>
        </div>
      </form>
    </Modal>
  );
}
