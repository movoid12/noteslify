import type { Options } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, {
  defaultSchema,
  type Options as SanitizeSchema,
} from 'rehype-sanitize';

const COLOR_VALUE_PATTERN =
  /^(?:#[0-9a-f]{3,8}|(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\([0-9a-z.%\s,/+-]+\)|[a-z]+)$/i;

const TEXT_ALIGN_VALUES = new Set([
  'left',
  'center',
  'right',
  'justify',
  'start',
  'end',
]);

const ALLOWED_INLINE_STYLES: Record<string, (value: string) => boolean> = {
  color: (value) => COLOR_VALUE_PATTERN.test(value),
  'background-color': (value) => COLOR_VALUE_PATTERN.test(value),
  'text-align': (value) => TEXT_ALIGN_VALUES.has(value.toLowerCase()),
};

/**
 * The note editor stores Tiptap HTML for rich-text notes, so the previewer
 * needs to accept the same tags and inline formatting that Tiptap produces
 * while still sanitizing arbitrary markdown/HTML before rendering.
 */
export const NOTE_HTML_SCHEMA: SanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), 'mark', 'u'],
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] ?? []), 'style'],
  },
  protocols: {
    ...defaultSchema.protocols,
    href: [...(defaultSchema.protocols?.href ?? []), 'tel', 'sms'],
  },
};

type HastNodeLike = {
  type: string;
  properties?: Record<string, unknown>;
  children?: HastNodeLike[];
};

/**
 * Keep only the style declarations the editor can legitimately produce
 * (text color, highlight color, alignment). Everything else — including
 * URL-based or layout-breaking values — is stripped.
 */
export function sanitizeInlineStyle(style: string): string | undefined {
  const safeDeclarations: string[] = [];

  for (const declaration of style.split(';')) {
    const separatorIndex = declaration.indexOf(':');
    if (separatorIndex === -1) {
      continue;
    }

    const property = declaration.slice(0, separatorIndex).trim().toLowerCase();
    const value = declaration
      .slice(separatorIndex + 1)
      .trim()
      .replace(/\s+/g, ' ');
    const validator = ALLOWED_INLINE_STYLES[property];

    if (!(value && validator?.(value))) {
      continue;
    }

    safeDeclarations.push(`${property}: ${value}`);
  }

  return safeDeclarations.length > 0 ? safeDeclarations.join('; ') : undefined;
}

function cleanInlineStyles(node: HastNodeLike) {
  if (node.type === 'element' && typeof node.properties?.style === 'string') {
    const safeStyle = sanitizeInlineStyle(node.properties.style);

    if (safeStyle) {
      node.properties.style = safeStyle;
    } else {
      delete node.properties.style;
    }
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      cleanInlineStyles(child);
    }
  }
}

export function rehypeSafeInlineStyles() {
  return (tree: HastNodeLike) => {
    cleanInlineStyles(tree);
  };
}

export const NOTE_REHYPE_PLUGINS: NonNullable<Options['rehypePlugins']> = [
  rehypeRaw,
  [rehypeSanitize, NOTE_HTML_SCHEMA],
  rehypeSafeInlineStyles,
];
