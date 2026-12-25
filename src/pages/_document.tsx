import { ColorSchemeScript, mantineHtmlProps } from '@mantine/core';
import Document, { Head, Html, Main, NextScript } from 'next/document';
import { inter, interTight } from '~/fonts';

export default class _Document extends Document {
  render() {
    return (
      <Html
        lang="en"
        className={`${inter.variable} ${interTight.variable}`}
        {...mantineHtmlProps}
      >
        <Head>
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
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
