'use client';

import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { Input, Tabs, useComputedColorScheme } from '@mantine/core';
import { IconMarkdown, IconNotes } from '@tabler/icons-react';
import CodeMirror from '@uiw/react-codemirror';
import type { ReactNode } from 'react';
import NoteRichTextEditor from '~/components/note-rich-text-editor';
import classes from './note-editor.module.css';

export type NoteContentMode = 'richtext' | 'markdown';

const NOTE_CONTENT_LABEL_ID = 'note-content-label';

const TABS_CLASS_NAMES = {
  list: classes.tabsList,
  tab: classes.tab,
  panel: classes.panel,
};

const MARKDOWN_EXTENSIONS = [
  markdown({
    base: markdownLanguage,
    codeLanguages: languages,
  }),
];

const CODE_MIRROR_BASIC_SETUP = {
  lineNumbers: true,
  foldGutter: true,
  dropCursor: false,
  allowMultipleSelections: false,
  indentOnInput: true,
  bracketMatching: true,
  closeBrackets: true,
  searchKeymap: true,
};

export function getNoteContentMode(content: string): NoteContentMode {
  const trimmed = content.trimStart();
  return !trimmed || trimmed.startsWith('<') ? 'richtext' : 'markdown';
}

function isNoteContentMode(value: string | null): value is NoteContentMode {
  return value === 'richtext' || value === 'markdown';
}

type NoteContentEditorProps = {
  value: string;
  mode: NoteContentMode;
  onModeChange: (mode: NoteContentMode) => void;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: ReactNode;
  errorId: string;
  dataPath: string;
};

export default function NoteContentEditor({
  value,
  mode,
  onModeChange,
  onChange,
  disabled = false,
  error,
  errorId,
  dataPath,
}: NoteContentEditorProps) {
  const colorScheme = useComputedColorScheme('light');
  const hasError = Boolean(error);

  return (
    <div>
      <div className={classes.contentLabelRow}>
        <Input.Label
          id={NOTE_CONTENT_LABEL_ID}
          labelElement="div"
          required
          className={classes.contentLabel}
        >
          Content
        </Input.Label>
      </div>

      <Tabs
        value={mode}
        onChange={(nextMode) => {
          if (isNoteContentMode(nextMode)) {
            onModeChange(nextMode);
          }
        }}
        unstyled
        keepMounted={false}
        aria-labelledby={NOTE_CONTENT_LABEL_ID}
        classNames={TABS_CLASS_NAMES}
      >
        <Tabs.List aria-label="Editor mode">
          <Tabs.Tab value="richtext" leftSection={<IconNotes size={14} />}>
            Rich text
          </Tabs.Tab>
          <Tabs.Tab value="markdown" leftSection={<IconMarkdown size={14} />}>
            Markdown
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="richtext">
          <NoteRichTextEditor
            value={value}
            onChange={onChange}
            disabled={disabled}
            hasError={hasError}
            errorId={errorId}
            dataPath={dataPath}
          />
        </Tabs.Panel>

        <Tabs.Panel value="markdown">
          <div className={classes.codeMirror} data-path={dataPath}>
            <CodeMirror
              value={value}
              editable={!disabled}
              theme={colorScheme === 'dark' ? 'dark' : 'light'}
              width="100%"
              height="300px"
              basicSetup={CODE_MIRROR_BASIC_SETUP}
              extensions={MARKDOWN_EXTENSIONS}
              onChange={onChange}
              placeholder="Write your markdown here..."
            />
          </div>
        </Tabs.Panel>
      </Tabs>

      {error ? (
        <Input.Error id={errorId} role="alert" mt={6}>
          {error}
        </Input.Error>
      ) : null}
    </div>
  );
}
