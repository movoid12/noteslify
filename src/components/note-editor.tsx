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
import { RichTextEditor } from '@mantine/tiptap';
import {
  IconAlertTriangle,
  IconCheck,
  IconMarkdown,
  IconNotes,
  IconWriting,
} from '@tabler/icons-react';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import { Color, TextStyle } from '@tiptap/extension-text-style';
import { useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import CodeMirror from '@uiw/react-codemirror';
import { useEffect, useId, useState } from 'react';
import { useNoteActions } from '~/hooks/use-notes';
import type { Topic } from '~/types/workspace';
import { pickColors } from '~/utils/markdown-config';
import classes from './note-editor.module.css';

type EditorMode = 'richtext' | 'markdown';

type NoteFormValues = {
  title: string;
  topicId: string;
  content: string;
};

const NOTE_FORM_NAME = 'note-editor';

function getDefaultTopicId(topics: Topic[], selectedTopicId?: string | null) {
  if (selectedTopicId && topics.some((topic) => topic.id === selectedTopicId)) {
    return selectedTopicId;
  }
  return topics[0]?.id ?? '';
}

export default function NoteEditor({
  opened,
  onClose,
  topics,
  selectedTopicId,
}: {
  opened: boolean;
  onClose: () => void;
  topics: Topic[];
  selectedTopicId?: string | null;
}) {
  const { createNote } = useNoteActions();
  const colorScheme = useComputedColorScheme('light');
  const contentErrorId = useId();

  const [content, setContent] = useState('');
  const [mode, setMode] = useState<EditorMode>('richtext');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<NoteFormValues>({
    name: NOTE_FORM_NAME,
    initialValues: {
      title: '',
      topicId: getDefaultTopicId(topics, selectedTopicId),
      content: '',
    },
    validate: {
      title: isNotEmpty('Enter a note title.'),
      topicId: isNotEmpty('Choose a workspace for this note.'),
      content: isNotEmptyHTML('Write something in your note.'),
    },
  });

  const isSubmitting = form.submitting || createNote.isPending;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Highlight,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle,
      Color,
    ],
    content,
    editorProps: {
      attributes: {
        'aria-label': 'Note content',
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const html = currentEditor.getHTML();
      setContent(html);
      form.setFieldValue('content', html);
    },
  });

  // Start every open with a fresh form and the current workspace preselected.
  useEffect(() => {
    if (!opened) {
      return;
    }

    form.setValues({
      title: '',
      topicId: getDefaultTopicId(topics, selectedTopicId),
      content: '',
    });
    form.clearErrors();
    form.resetTouched();
    setContent('');
    setMode('richtext');
    setSubmitError(null);
    editor?.commands.clearContent(false);
  }, [opened, editor]);

  useEffect(() => {
    if (!editor) {
      return;
    }

    const dom = editor.view.dom;
    if (form.errors.content) {
      dom.setAttribute('aria-invalid', 'true');
      dom.setAttribute('aria-describedby', contentErrorId);
    } else {
      dom.removeAttribute('aria-invalid');
      dom.removeAttribute('aria-describedby');
    }
  }, [editor, form.errors.content, contentErrorId]);

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }
    onClose();
  };

  const handleClear = () => {
    form.setFieldValue('title', '');
    form.setFieldValue('content', '');
    form.clearErrors();
    form.resetTouched();
    setContent('');
    setSubmitError(null);
    editor?.commands.clearContent(false);
    form.focusInput('title');
  };

  const handleSubmit = form.onSubmit(
    async (values) => {
      setSubmitError(null);

      try {
        await createNote.mutateAsync({
          topicId: values.topicId,
          title: values.title.trim(),
          content: values.content.trim(),
        });
        onClose();
      } catch (error) {
        setSubmitError(
          error instanceof Error && error.message
            ? error.message
            : 'Could not save the note. Please try again.',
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
            <IconWriting size={18} />
          </span>
          <div>
            <h2 className={classes.title}>New note</h2>
            <p className={classes.subtitle}>
              Capture an idea now. You can always come back and refine it.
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
          {...form.getInputProps('topicId')}
          label="Workspace"
          description="Choose where this note will live."
          data={topics.map((topic) => ({
            value: topic.id,
            label: topic.title,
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
              <RichTextEditor editor={editor} className={classes.editorRoot}>
                <RichTextEditor.Toolbar sticky>
                  <RichTextEditor.ControlsGroup>
                    <RichTextEditor.ColorPicker colors={pickColors} />
                    <RichTextEditor.Bold />
                    <RichTextEditor.Italic />
                    <RichTextEditor.Underline />
                    <RichTextEditor.Strikethrough />
                    <RichTextEditor.ClearFormatting />
                    <RichTextEditor.Highlight />
                    <RichTextEditor.Code />
                  </RichTextEditor.ControlsGroup>

                  <RichTextEditor.ControlsGroup>
                    <RichTextEditor.H1 />
                    <RichTextEditor.H2 />
                    <RichTextEditor.H3 />
                    <RichTextEditor.H4 />
                  </RichTextEditor.ControlsGroup>

                  <RichTextEditor.ControlsGroup>
                    <RichTextEditor.Hr />
                    <RichTextEditor.BulletList />
                    <RichTextEditor.OrderedList />
                  </RichTextEditor.ControlsGroup>

                  <RichTextEditor.ControlsGroup>
                    <RichTextEditor.Link />
                    <RichTextEditor.Unlink />
                  </RichTextEditor.ControlsGroup>

                  <RichTextEditor.ControlsGroup>
                    <RichTextEditor.AlignLeft />
                    <RichTextEditor.AlignCenter />
                    <RichTextEditor.AlignJustify />
                    <RichTextEditor.AlignRight />
                  </RichTextEditor.ControlsGroup>
                </RichTextEditor.Toolbar>
                <RichTextEditor.Content
                  data-path={`${NOTE_FORM_NAME}-content`}
                  className={classes.content}
                />
              </RichTextEditor>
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
              onClick={handleClear}
              disabled={isSubmitting}
            >
              Clear
            </Button>
            <Button
              type="submit"
              leftSection={<IconCheck size={16} />}
              loading={isSubmitting}
              className={classes.saveButton}
            >
              Save note
            </Button>
          </Group>
        </div>
      </form>
    </Modal>
  );
}
