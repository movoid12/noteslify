'use client';

import {
  Alert,
  Button,
  Group,
  Modal,
  NativeSelect,
  TextInput,
} from '@mantine/core';
import { isNotEmpty, isNotEmptyHTML, useForm } from '@mantine/form';
import {
  IconAlertTriangle,
  IconCheck,
  IconPencil,
  IconWriting,
} from '@tabler/icons-react';
import { useId, useState } from 'react';
import NoteContentEditor, {
  getNoteContentMode,
  type NoteContentMode,
} from '~/components/note-content-editor';
import { useNoteActions } from '~/hooks/use-notes';
import {
  getActionErrorMessage,
  getActionFieldErrors,
} from '~/lib/action-errors';
import type { Note, Workspace } from '~/types/workspace';
import classes from './note-editor.module.css';

export type NoteEditorWorkspace = Pick<Workspace, 'id' | 'title'>;

type NoteFormValues = {
  title: string;
  workspaceId: string;
  content: string;
};

type NoteEditorProps = {
  opened: boolean;
  onClose: () => void;
  workspaces: NoteEditorWorkspace[];
  selectedWorkspaceId?: string | null;
  note?: Note | null;
  onSaved?: (note: Note) => void;
};

type NoteEditorFormProps = Omit<NoteEditorProps, 'opened'> & {
  isSaving: boolean;
  onSave: (values: NoteFormValues, noteId?: string) => Promise<Note>;
};

const NOTE_FORM_NAME = 'note-editor';
const NOTE_FORM_FIELDS = ['title', 'workspaceId', 'content'] as const;

const NOTE_FORM_VALIDATION = {
  title: isNotEmpty('Enter a note title.'),
  workspaceId: isNotEmpty('Choose a workspace for this note.'),
  content: isNotEmptyHTML('Write something in your note.'),
};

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

function NoteEditorForm({
  workspaces,
  selectedWorkspaceId,
  note,
  onClose,
  onSaved,
  isSaving,
  onSave,
}: NoteEditorFormProps) {
  const contentErrorId = useId();
  const isEditing = Boolean(note);
  const [initialValues] = useState<NoteFormValues>(() =>
    getInitialFormValues(note, workspaces, selectedWorkspaceId),
  );
  const [mode, setMode] = useState<NoteContentMode>(() =>
    getNoteContentMode(initialValues.content),
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<NoteFormValues>({
    name: NOTE_FORM_NAME,
    mode: 'uncontrolled',
    initialValues,
    validate: NOTE_FORM_VALIDATION,
  });

  const isSubmitting = form.submitting || isSaving;

  const focusFirstInvalidField = (errors: object) => {
    const [firstInvalidField] = Object.keys(errors);
    if (firstInvalidField) {
      form.focusInput(firstInvalidField);
    }
  };

  const handleReset = () => {
    form.reset();
    setSubmitError(null);
    if (note) {
      setMode(getNoteContentMode(form.getInitialValues().content));
    }
    form.focusInput('title');
  };

  const handleSubmit = form.onSubmit(
    async (values) => {
      setSubmitError(null);
      try {
        const savedNote = await onSave(
          {
            workspaceId: values.workspaceId,
            title: values.title.trim(),
            content: values.content.trim(),
          },
          note?.id,
        );
        onSaved?.(savedNote);
        onClose();
      } catch (error) {
        const fieldErrors = getActionFieldErrors(error, NOTE_FORM_FIELDS);
        if (fieldErrors) {
          form.setErrors(fieldErrors);
          focusFirstInvalidField(fieldErrors);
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
      focusFirstInvalidField(errors);
    },
  );

  return (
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

      <NoteContentEditor
        value={form.values.content}
        mode={mode}
        onModeChange={setMode}
        onChange={(nextContent) => form.setFieldValue('content', nextContent)}
        disabled={isSubmitting}
        error={form.errors.content}
        errorId={contentErrorId}
        dataPath={`${NOTE_FORM_NAME}-content`}
      />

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
  );
}

export default function NoteEditor({
  opened,
  onClose,
  workspaces,
  selectedWorkspaceId,
  note,
  onSaved,
}: NoteEditorProps) {
  const { createNote, updateNote } = useNoteActions();
  const isSaving = createNote.isPending || updateNote.isPending;
  const isEditing = Boolean(note);

  const handleClose = () => {
    if (isSaving) {
      return;
    }
    onClose();
  };

  const handleSave = (values: NoteFormValues, noteId?: string) => {
    if (noteId) {
      return updateNote.mutateAsync({ id: noteId, ...values });
    }
    return createNote.mutateAsync(values);
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      size="xl"
      closeOnClickOutside={!isSaving}
      closeOnEscape={!isSaving}
      withCloseButton={!isSaving}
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
      <NoteEditorForm
        key={note?.id ?? 'new'}
        workspaces={workspaces}
        selectedWorkspaceId={selectedWorkspaceId}
        note={note}
        onClose={onClose}
        onSaved={onSaved}
        isSaving={isSaving}
        onSave={handleSave}
      />
    </Modal>
  );
}
