import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { describe, expect, it } from 'vitest';
import { createMarkdownComponents } from '../utils/markdown-config';
import { NOTE_REHYPE_PLUGINS, sanitizeInlineStyle } from './markdown-preview';

function renderNote(content: string) {
  return renderToStaticMarkup(
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={NOTE_REHYPE_PLUGINS}
    >
      {content}
    </ReactMarkdown>,
  );
}

describe('sanitizeInlineStyle', () => {
  it('keeps safe editor styles and strips everything else', () => {
    expect(
      sanitizeInlineStyle(
        'color: #d93b2a; text-align: center; position: fixed; background-image: url(https://example.com/x.png)',
      ),
    ).toBe('color: #d93b2a; text-align: center');
    expect(sanitizeInlineStyle('background-color: rgb(255, 0, 0)')).toBe(
      'background-color: rgb(255, 0, 0)',
    );
    expect(sanitizeInlineStyle('color: expression(alert(1))')).toBeUndefined();
  });
});

describe('note markdown preview', () => {
  it('preserves rich-text editor formatting such as underline, highlight, color and alignment', () => {
    const html = renderNote(
      '<h2 style="text-align: center">Title</h2><p style="text-align: right">hello <u>world</u> <mark>marked</mark> <span style="color: #d93b2a">red</span> <s>strike</s></p>',
    );

    expect(html).toContain('<h2 style="text-align:center">Title</h2>');
    expect(html).toContain('<p style="text-align:right">');
    expect(html).toContain('<u>world</u>');
    expect(html).toContain('<mark>marked</mark>');
    expect(html).toContain('<span style="color:#d93b2a">red</span>');
    expect(html).toContain('<s>strike</s>');
  });

  it('renders GFM tables with alignment and task lists', () => {
    const html = renderNote(
      '| Name | Count |\n| :--- | ---: |\n| A | 2 |\n\n- [x] done\n- [ ] todo',
    );

    expect(html).toContain('text-align:right');
    expect(html).toContain('class="contains-task-list"');
    expect(html).toContain('class="task-list-item"');
    expect(html).toContain('type="checkbox"');
  });

  it('removes unsafe HTML, event handlers, URLs and styles', () => {
    const html = renderNote(
      '<p onclick="alert(1)" style="color: red; position: fixed; background-image: url(javascript:alert(1))">safe</p><script>alert("xss")</script><a href="javascript:alert(1)">bad</a>',
    );

    expect(html).toContain('<p style="color:red">safe</p>');
    expect(html).not.toContain('onclick');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('position');
    expect(html).not.toContain('background-image');
    expect(html).toContain('<a>bad</a>');
  });

  it('highlights fenced code blocks without nesting pre elements', () => {
    const html = renderToStaticMarkup(
      <ReactMarkdown
        components={createMarkdownComponents('light')}
        remarkPlugins={[remarkGfm]}
        rehypePlugins={NOTE_REHYPE_PLUGINS}
      >
        {'```js\nconst answer = 42;\n```'}
      </ReactMarkdown>,
    );

    expect(html.match(/<pre/g)).toHaveLength(1);
    expect(html).toContain('const');
    expect(html).toContain('var(--mantine-color-surface-sunken)');
  });
});
