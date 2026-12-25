'use client';

import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import {
  Alert,
  Button,
  Group,
  NativeSelect,
  Paper,
  Tabs,
  TextInput,
  useComputedColorScheme,
} from '@mantine/core';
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
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { useNoteActions } from '~/hooks/use-notes';
import type { Topic } from '~/types/workspace';
import { pickColors } from '~/utils/markdown-config';
import classes from './note-editor.module.css';

type EditorMode = 'richtext' | 'markdown';

type EditorErrors = {
  title?: string;
  content?: string;
  topic?: string;
};

export default function NoteEditor({
  topics,
  selectedTopicId,
}: {
  topics: Topic[];
  selectedTopicId?: string | null;
}) {
  const { createNote } = useNoteActions();
  const colorScheme = useComputedColorScheme('light');
  const contentErrorId = useId();

  const [title, setTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [mode, setMode] = useState<EditorMode>('richtext');
  const [topicId, setTopicId] = useState(
    () => selectedTopicId ?? topics[0]?.id ?? '',
  );
  const [errors, setErrors] = useState<EditorErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  // Follow the topic selected in the sidebar while keeping the composer usable
  // when the editor changes topic manually.
  useEffect(() => {
    setTopicId(selectedTopicId ?? topics[0]?.id ?? '');
  }, [selectedTopicId, topics]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Highlight,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle,
      Color,
    ],
    content: noteContent,
    editorProps: {
      attributes: {
        'aria-label': 'Note content',
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      setNoteContent(currentEditor.getHTML());
      setErrors((current) =>
        current.content ? { ...current, content: undefined } : current,
      );
      setSavedMessage(null);
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const dom = editor.view.dom;
    if (errors.content) {
      dom.setAttribute('aria-invalid', 'true');
      dom.setAttribute('aria-describedby', contentErrorId);
    } else {
      dom.removeAttribute('aria-invalid');
      dom.removeAttribute('aria-describedby');
    }
  }, [editor, errors.content, contentErrorId]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSavedMessage(null);

    const trimmedTitle = title.trim();
    const trimmedContent = noteContent.trim();
    const nextErrors: EditorErrors = {};

    if (!trimmedTitle) {
      nextErrors.title = 'Enter a note title.';
    }
    if (!trimmedContent) {
      nextErrors.content = 'Write something in your note.';
    }
    if (!(topicId && topics.some((topic) => topic.id === topicId))) {
      nextErrors.topic = 'Choose a topic for this note.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.title) {
        titleRef.current?.focus();
      } else if (nextErrors.content) {
        editor?.commands.focus();
      }
      return;
    }

    createNote.mutate(
      {
        topicId,
        title: trimmedTitle,
        content: trimmedContent,
      },
      {
        onSuccess: (created) => {
          setTitle('');
          setNoteContent('');
          setErrors({});
          editor?.commands.clearContent(true);
          setSavedMessage(
            created?.topicTitle
              ? `Saved to ${created.topicTitle}.`
              : 'Note saved.',
          );
        },
        onError: (error) => {
          setSubmitError(
            error.message || 'Could not save the note. Please try again.',
          );
        },
      },
    );
  };

  const handleClear = () => {
    setTitle('');
    setNoteContent('');
    setErrors({});
    setSubmitError(null);
    setSavedMessage(null);
    editor?.commands.clearContent(true);
    titleRef.current?.focus();
  };

  return (
    <Paper
      id="new-note"
      className={classes.composer}
      withBorder={false}
      aria-labelledby="new-note-title"
    >
      <div className={classes.header}>
        <div className={classes.headerMain}>
          <span className={classes.headerIcon} aria-hidden="true">
            <IconWriting size={18} />
          </span>
          <div>
            <h2 id="new-note-title" className={classes.title}>
              New note
            </h2>
            <p className={classes.subtitle}>
              Capture an idea now. You can always come back and refine it.
            </p>
          </div>
        </div>
      </div>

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
          ref={titleRef}
          label="Title"
          placeholder="Give your note a short, clear title"
          value={title}
          onChange={(event) => {
            setTitle(event.currentTarget.value);
            if (errors.title) {
              setErrors((current) => ({ ...current, title: undefined }));
            }
            setSavedMessage(null);
            setSubmitError(null);
          }}
          error={errors.title}
          maxLength={200}
          required
          autoComplete="off"
          className={classes.titleInput}
          id="note-title"
        />

        <NativeSelect
          label="Topic"
          description="Choose where this note will live."
          data={topics.map((topic) => ({
            value: topic.id,
            label: topic.title,
          }))}
          value={topicId}
          onChange={(event) => {
            setTopicId(event.currentTarget.value);
            if (errors.topic) {
              setErrors((current) => ({ ...current, topic: undefined }));
            }
            setSubmitError(null);
          }}
          error={errors.topic}
          required
          className={classes.select}
        />

        <div>
          <div className={classes.contentLabelRow}>
            <span id="note-content-label" className={classes.contentLabel}>
              Content
            </span>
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
                <RichTextEditor.Content className={classes.content} />
              </RichTextEditor>
            </Tabs.Panel>

            <Tabs.Panel value="markdown">
              <div className={classes.codeMirror}>
                <CodeMirror
                  value={noteContent}
                  editable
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
                    setNoteContent(value);
                    if (errors.content) {
                      setErrors((current) => ({
                        ...current,
                        content: undefined,
                      }));
                    }
                    setSavedMessage(null);
                    setSubmitError(null);
                  }}
                  placeholder="Write your markdown here..."
                />
              </div>
            </Tabs.Panel>
          </Tabs>
          {errors.content ? (
            <p id={contentErrorId} className={classes.fieldError} role="alert">
              {errors.content}
            </p>
          ) : null}
        </div>

        <div className={classes.actions}>
          <div>
            {savedMessage ? (
              <p className={classes.savedMessage} role="status">
                <IconCheck size={15} aria-hidden="true" />
                {savedMessage}
              </p>
            ) : (
              <p className={classes.hint}>
                Rich text and Markdown share the same note.
              </p>
            )}
          </div>
          <Group gap="sm" className={classes.actionsRight}>
            <Button
              type="button"
              variant="default"
              onClick={handleClear}
              disabled={createNote.isPending}
            >
              Clear
            </Button>
            <Button
              type="submit"
              leftSection={<IconCheck size={16} />}
              loading={createNote.isPending}
              className={classes.saveButton}
            >
              Save note
            </Button>
          </Group>
        </div>
      </form>
    </Paper>
  );
}
