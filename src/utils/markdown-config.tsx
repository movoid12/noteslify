import { useComputedColorScheme } from '@mantine/core';
import { isValidElement, type ReactNode, useMemo } from 'react';
import type { Components } from 'react-markdown';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import c from 'react-syntax-highlighter/dist/esm/languages/prism/c';
import cpp from 'react-syntax-highlighter/dist/esm/languages/prism/cpp';
import csharp from 'react-syntax-highlighter/dist/esm/languages/prism/csharp';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import diff from 'react-syntax-highlighter/dist/esm/languages/prism/diff';
import docker from 'react-syntax-highlighter/dist/esm/languages/prism/docker';
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import rust from 'react-syntax-highlighter/dist/esm/languages/prism/rust';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import {
  oneDark,
  oneLight,
} from 'react-syntax-highlighter/dist/esm/styles/prism';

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

const PRISM_LANGUAGES = {
  markup,
  css,
  javascript,
  jsx,
  typescript,
  tsx,
  json,
  bash,
  python,
  sql,
  yaml,
  markdown,
  java,
  c,
  csharp,
  cpp,
  go,
  rust,
  diff,
  docker,
};

for (const [name, language] of Object.entries(PRISM_LANGUAGES)) {
  SyntaxHighlighter.registerLanguage(name, language);
}

const SUPPORTED_LANGUAGES = new Set(Object.keys(PRISM_LANGUAGES));

const LANGUAGE_ALIASES = new Map<string, string>([
  ['c#', 'csharp'],
  ['c++', 'cpp'],
  ['cs', 'csharp'],
  ['dotnet', 'csharp'],
  ['dockerfile', 'docker'],
  ['html', 'markup'],
  ['js', 'javascript'],
  ['md', 'markdown'],
  ['py', 'python'],
  ['sh', 'bash'],
  ['shell', 'bash'],
  ['svg', 'markup'],
  ['ts', 'typescript'],
  ['xml', 'markup'],
  ['yml', 'yaml'],
]);

type CodeElementProps = {
  className?: string;
  children?: ReactNode;
};

function getSupportedLanguage(className?: string) {
  if (!className) {
    return null;
  }

  const match = /(?:^|\s)language-([\w#+-]+)/.exec(className);
  const rawLanguage = match?.[1]?.toLowerCase();
  if (!rawLanguage) {
    return null;
  }

  const language = LANGUAGE_ALIASES.get(rawLanguage) ?? rawLanguage;
  return SUPPORTED_LANGUAGES.has(language) ? language : null;
}

export function createMarkdownComponents(
  colorScheme: 'light' | 'dark',
): Components {
  return {
    code({ children, className, node: _node, ...props }) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
    pre({ children, node: _node, ...props }) {
      const codeElement = isValidElement<CodeElementProps>(children)
        ? children
        : null;
      const supportedLanguage = getSupportedLanguage(
        codeElement?.props.className,
      );

      if (!supportedLanguage) {
        return <pre {...props}>{children}</pre>;
      }

      const code = String(codeElement?.props.children ?? '').replace(/\n$/, '');

      return (
        <SyntaxHighlighter
          language={supportedLanguage}
          style={colorScheme === 'dark' ? oneDark : oneLight}
          customStyle={{
            margin: 0,
            padding: '0.9rem 1rem',
            borderRadius: 'inherit',
            background: 'var(--mantine-color-surface-sunken)',
            color: 'var(--app-ink)',
            fontSize: '0.875rem',
            lineHeight: 1.6,
          }}
          codeTagProps={{
            style: {
              fontFamily: 'var(--mantine-font-family-monospace)',
              fontSize: 'inherit',
            },
          }}
        >
          {code}
        </SyntaxHighlighter>
      );
    },
    a({ children, href, node: _node, ...props }) {
      const isExternal = Boolean(href && /^(?:https?:)?\/\//i.test(href));

      return (
        <a
          href={href}
          {...props}
          {...(isExternal
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : {})}
        >
          {children}
        </a>
      );
    },
  };
}

export function useMarkdownComponents() {
  const colorScheme = useComputedColorScheme('light');

  return useMemo(() => createMarkdownComponents(colorScheme), [colorScheme]);
}
