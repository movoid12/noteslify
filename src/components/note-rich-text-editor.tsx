'use client';

import { Link, RichTextEditor } from '@mantine/tiptap';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import { Color, TextStyle } from '@tiptap/extension-text-style';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import { useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef } from 'react';
import { pickColors } from '~/utils/markdown-config';
import classes from './note-editor.module.css';

const EDITOR_EXTENSIONS = [
  StarterKit.configure({
    link: false,
    heading: { levels: [1, 2, 3, 4] },
  }),
  Link.configure({
    openOnClick: false,
    autolink: true,
    linkOnPaste: true,
    defaultProtocol: 'https',
    // biome-ignore lint/style/useNamingConvention: Tiptap Link option name
    HTMLAttributes: {
      rel: 'noopener noreferrer nofollow',
      target: '_blank',
    },
  }),
  Highlight,
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  TextStyle,
  Color,
  Placeholder.configure({
    placeholder: 'Write something…',
  }),
  CharacterCount.configure({
    wordCounter: (text) => text.split(/\s+/).filter(Boolean).length,
  }),
];

const EDITOR_PROPS = {
  attributes: {
    'aria-label': 'Note content',
    'aria-labelledby': 'note-content-label',
    'aria-multiline': 'true',
    spellcheck: 'true',
  },
};

const EDITOR_CLASS_NAMES = {
  toolbar: classes.toolbar,
  controlsGroup: classes.controlsGroup,
  control: classes.control,
  content: classes.content,
};

type NoteRichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  errorId?: string;
  dataPath?: string;
};

export default function NoteRichTextEditor({
  value,
  onChange,
  disabled = false,
  hasError = false,
  errorId,
  dataPath,
}: NoteRichTextEditorProps) {
  // `content` is only read when the editor is created; later updates flow
  // through the controlled sync effect below.
  const initialContent = useRef(value);
  const lastEmittedValue = useRef<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: EDITOR_EXTENSIONS,
    content: initialContent.current,
    editorProps: EDITOR_PROPS,
    onUpdate: ({ editor: currentEditor }) => {
      const html = currentEditor.getHTML();
      lastEmittedValue.current = html;
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }

    const currentHtml = editor.isEmpty ? '' : editor.getHTML();
    if (value === currentHtml || value === lastEmittedValue.current) {
      return;
    }

    if (value.trim().length === 0) {
      editor.commands.clearContent(false);
    } else {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }

    const shouldBeEditable = !disabled;
    if (editor.isEditable !== shouldBeEditable) {
      editor.setEditable(shouldBeEditable, false);
    }
  }, [disabled, editor]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }

    const dom = editor.view.dom;
    if (hasError) {
      dom.setAttribute('aria-invalid', 'true');
      if (errorId) {
        dom.setAttribute('aria-describedby', errorId);
      }
    } else {
      dom.removeAttribute('aria-invalid');
      dom.removeAttribute('aria-describedby');
    }
  }, [editor, errorId, hasError]);

  const counts = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      if (!currentEditor || currentEditor.isDestroyed) {
        return null;
      }

      return {
        words: currentEditor.storage.characterCount.words(),
        characters: currentEditor.storage.characterCount.characters(),
      };
    },
  });

  return (
    <>
      <RichTextEditor
        editor={editor}
        className={classes.editorRoot}
        classNames={EDITOR_CLASS_NAMES}
      >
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
            <RichTextEditor.Blockquote />
            <RichTextEditor.BulletList />
            <RichTextEditor.OrderedList />
            <RichTextEditor.CodeBlock />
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

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Undo />
            <RichTextEditor.Redo />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content data-path={dataPath} />
      </RichTextEditor>

      {counts ? (
        <p className={classes.editorMeta}>
          {counts.words} {counts.words === 1 ? 'word' : 'words'} ·{' '}
          {counts.characters}{' '}
          {counts.characters === 1 ? 'character' : 'characters'}
        </p>
      ) : null}
    </>
  );
}
