import '@mantine/core/styles.css';
import '@mantine/tiptap/styles.css';
import '~/styles/globals.css';

import { ColorSchemeScript, mantineHtmlProps } from '@mantine/core';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { inter, interTight } from '~/fonts';
import Providers from './providers';

export const metadata: Metadata = {
  title: {
    default: 'Noteslify — Calm notes workspace',
    template: '%s — Noteslify',
  },
  description:
    'Noteslify is a calm, focused home for your notes. Organize by workspace and write in rich text or Markdown.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${interTight.variable}`}
      {...mantineHtmlProps}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <meta
          name="theme-color"
          content="#fefdfc"
          media="(prefers-color-scheme: light)"
        />
        <meta
          name="theme-color"
          content="#1b1917"
          media="(prefers-color-scheme: dark)"
        />
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
