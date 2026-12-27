'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { NOTE_REHYPE_PLUGINS } from '~/lib/markdown-preview';
import { useMarkdownComponents } from '~/utils/markdown-config';

const REMARK_PLUGINS = [remarkGfm];

export default function NoteContentPreview({ content }: { content: string }) {
  const components = useMarkdownComponents();

  return (
    <div className="prose">
      <ReactMarkdown
        components={components}
        remarkPlugins={REMARK_PLUGINS}
        rehypePlugins={NOTE_REHYPE_PLUGINS}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
