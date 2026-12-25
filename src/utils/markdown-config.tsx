import type { Components } from 'react-markdown';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';

export const pickColors = [
  '#25262b',
  '#868e96',
  '#fa5252',
  '#e64980',
  '#be4bdb',
  '#7950f2',
  '#4c6ef5',
  '#228be6',
  '#15aabf',
  '#12b886',
  '#40c057',
  '#82c91e',
  '#fab005',
  '#fd7e14',
];

export const markdownConf: Components = {
  code({ children, className, node: _node, style: _style, ...props }) {
    const match = /language-(\w+)/.exec(className || '');
    const language = match?.[1];

    return language ? (
      <SyntaxHighlighter style={oneDark} PreTag="div" language={language}>
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    ) : (
      <code className={className ? className : ''} style={_style} {...props}>
        {children}
      </code>
    );
  },
};
