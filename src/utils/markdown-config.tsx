import { useComputedColorScheme } from '@mantine/core';
import { useMemo } from 'react';
import type { Components } from 'react-markdown';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import {
  oneDark,
  oneLight,
} from 'react-syntax-highlighter/dist/cjs/styles/prism';

export const pickColors = [
  '#25221e',
  '#6f6c69',
  '#d93b2a',
  '#ee6449',
  '#a95700',
  '#8a6d00',
  '#4c7a45',
  '#3f7475',
  '#0f66ae',
  '#9c36b5',
];

export function useMarkdownComponents() {
  const colorScheme = useComputedColorScheme('light');

  return useMemo<Components>(
    () => ({
      code({ children, className, node: _node, style: _style, ...props }) {
        const match = /language-(\w+)/.exec(className || '');
        const language = match?.[1];

        return language ? (
          <SyntaxHighlighter
            style={colorScheme === 'dark' ? oneDark : oneLight}
            PreTag="div"
            language={language}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        ) : (
          <code
            className={className ? className : ''}
            style={_style}
            {...props}
          >
            {children}
          </code>
        );
      },
      a({ children, href, node: _node, ...props }) {
        const isExternal = Boolean(href && /^https?:\/\//.test(href));

        return (
          <a
            href={href}
            {...props}
            {...(isExternal
              ? { target: '_blank', rel: 'noreferrer noopener' }
              : {})}
          >
            {children}
          </a>
        );
      },
    }),
    [colorScheme],
  );
}
