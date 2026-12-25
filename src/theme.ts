// biome-ignore-all lint/style/useNamingConvention: Mantine component keys are PascalCase
import { type CSSVariablesResolver, createTheme } from '@mantine/core';
import { inter, interTight } from '~/fonts';

/**
 * Noteslify design tokens.
 *
 * The palette, radii, spacing and type scale are inherited from the Todoist
 * design language (warm canvas, ink typography, single tactile red action,
 * pastel selection states, hairline-bordered surfaces) and exposed through
 * Mantine's theme and CSS variables so every component shares one source of
 * truth.
 */

// Primary shade 6 is a slightly deeper Todoist red so white button labels keep
// AA contrast (4.56:1). Shade 5 keeps the exact brand red for accents.
const todoist = [
  '#fff1ee',
  '#ffe1db',
  '#ffc4b8',
  '#ffa18f',
  '#f97d68',
  '#e34432',
  '#d93b2a',
  '#c73727',
  '#a82d20',
  '#87241a',
] as const;

const gray = [
  '#f9f7f6',
  '#f4f2f0',
  '#ece9e6',
  '#e4e4e4',
  '#d8d7d6',
  '#b8b5b1',
  '#8a8681',
  '#6f6c69',
  '#4a4743',
  '#2c2925',
] as const;

const dark = [
  '#d6cec7',
  '#b8afa7',
  '#938a82',
  '#6f6861',
  '#4f4943',
  '#3b3531',
  '#322d29',
  '#292521',
  '#201d1a',
  '#171513',
] as const;

const sage = [
  '#f0f6df',
  '#e3efcc',
  '#cfe3b2',
  '#b6d28f',
  '#9cc277',
  '#78a271',
  '#5c8957',
  '#4c7a45',
  '#3b6236',
  '#2d4b29',
] as const;

const teal = [
  '#edf6f5',
  '#d9ecea',
  '#b9dad7',
  '#93c2bf',
  '#6b9fa0',
  '#53878a',
  '#3f7475',
  '#325e60',
  '#294c4e',
  '#1f3b3c',
] as const;

const coral = [
  '#fff0ec',
  '#ffe0d8',
  '#ffc2b2',
  '#ff9c83',
  '#f97f64',
  '#ee6449',
  '#d24a30',
  '#b33b26',
  '#933022',
  '#74261b',
] as const;

const orange = [
  '#fff3e6',
  '#ffe3c7',
  '#ffc78f',
  '#fca956',
  '#e87600',
  '#cc6400',
  '#a95700',
  '#8a4600',
  '#6e3800',
  '#542b00',
] as const;

export const theme = createTheme({
  primaryColor: 'todoist',
  primaryShade: { light: 6, dark: 6 },
  autoContrast: true,
  luminanceThreshold: 0.2,
  defaultRadius: 'sm',
  focusRing: 'auto',
  cursorType: 'pointer',
  respectReducedMotion: true,
  white: '#ffffff',
  black: '#000000',
  colors: { todoist, gray, dark, sage, teal, coral, orange },
  surfaces: {
    light: {
      page: '#fefdfc',
      panel: '#ffffff',
      panel2: '#ffffff',
      sunken: '#f9f7f6',
      muted: '#f4f2f0',
      input: '#ffffff',
    },
    dark: {
      page: '#1b1917',
      panel: '#24211e',
      panel2: '#2c2825',
      sunken: '#141211',
      muted: '#25221f',
      input: '#23201d',
    },
  },
  fontFamily: `${inter.style.fontFamily}, "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
  headings: {
    fontFamily: `${interTight.style.fontFamily}, "Inter Tight", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
    fontWeight: '600',
    textWrap: 'balance',
    sizes: {
      h1: { fontSize: '2.25rem', lineHeight: '1.15', fontWeight: '600' },
      h2: { fontSize: '1.75rem', lineHeight: '1.2', fontWeight: '600' },
      h3: { fontSize: '1.375rem', lineHeight: '1.3', fontWeight: '600' },
      h4: { fontSize: '1.125rem', lineHeight: '1.4', fontWeight: '600' },
      h5: { fontSize: '1rem', lineHeight: '1.45', fontWeight: '600' },
      h6: { fontSize: '0.875rem', lineHeight: '1.5', fontWeight: '600' },
    },
  },
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
  },
  lineHeights: {
    xs: '1.4',
    sm: '1.5',
    md: '1.6',
    lg: '1.65',
    xl: '1.7',
  },
  fontWeights: {
    regular: '400',
    medium: '500',
    bold: '600',
  },
  radius: {
    xs: '0.375rem',
    sm: '0.5rem',
    md: '0.625rem',
    lg: '0.9375rem',
    xl: '1.25rem',
    full: '9999px',
  },
  spacing: {
    xxs: '0.25rem',
    xs: '0.5rem',
    sm: '0.75rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem',
  },
  shadows: {
    xs: '0 1px 0 rgba(37, 34, 30, 0.04)',
    sm: '0 4px 14px -8px rgba(37, 34, 30, 0.18)',
    md: '0 14px 28px -16px rgba(37, 34, 30, 0.22), 0 10px 48px -24px rgba(37, 34, 30, 0.12)',
    lg: '0 18px 36px -18px rgba(37, 34, 30, 0.26), 0 10px 48px -20px rgba(37, 34, 30, 0.14)',
    xl: '0 24px 48px -24px rgba(37, 34, 30, 0.3), 0 10px 48px -16px rgba(37, 34, 30, 0.16)',
  },
  components: {
    Anchor: {
      defaultProps: { underline: 'hover' },
    },
    ActionIcon: {
      defaultProps: { radius: 'sm', variant: 'subtle' },
    },
    Badge: {
      defaultProps: { radius: 'xs', variant: 'light' },
    },
    Button: {
      defaultProps: { radius: 'sm' },
    },
    Card: {
      defaultProps: { radius: 'md' },
    },
    Menu: {
      defaultProps: { radius: 'md', shadow: 'md' },
    },
    Modal: {
      defaultProps: { centered: true, padding: 'lg', radius: 'md' },
    },
    NativeSelect: {
      defaultProps: { radius: 'sm', size: 'md' },
    },
    Paper: {
      defaultProps: { radius: 'md' },
    },
    TextInput: {
      defaultProps: { radius: 'sm', size: 'md' },
    },
    Tooltip: {
      defaultProps: { radius: 'sm', withArrow: true },
    },
  },
});

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-text': '#25221e',
    '--mantine-color-dimmed': '#6f6c69',
    '--mantine-color-anchor': '#0f66ae',
    '--mantine-color-default-color': '#25221e',
    '--mantine-color-default-border': '#d8d7d6',
    '--mantine-color-default-hover': '#f0efef',
    '--mantine-color-placeholder': '#8a8681',
    '--mantine-color-border': '#d8d7d6',
    '--mantine-color-border-subtle': '#e4e4e4',
    '--mantine-color-border-input': '#d8d7d6',
    '--mantine-color-success': '#4c7a45',
    '--mantine-color-error': '#b83020',
    '--app-peach-band': '#fff6f0',
    '--app-tint-mint': '#ebf5f0',
    '--app-tint-peach': '#ffefe5',
    '--app-tint-butter': '#fff5db',
    '--app-idle': '#f9f7f6',
    '--app-fill-subtle': '#f0efef',
    '--app-hairline': '#d8d7d6',
    '--app-hairline-soft': '#e4e4e4',
    '--app-ink': '#25221e',
    '--app-ink-muted': '#6f6c69',
    '--app-link': '#0f66ae',
    '--app-accent-coral': '#b83f28',
    '--app-accent-sage': '#4c7a45',
    '--app-accent-teal': '#3f7475',
    '--app-accent-orange': '#a95700',
    '--app-tag-orange-bg': '#fdf0e4',
    '--app-tag-orange-ink': '#a95700',
    '--app-tag-sage-bg': '#f0f6df',
    '--app-tag-sage-ink': '#4c7a45',
    '--app-peach-lip': '#ffb399',
    '--app-card-bg': '#ffffff',
    '--app-card-border': '#e4e4e4',
    '--app-shadow-float':
      '0 14px 19px -9px rgba(37, 34, 30, 0.14), 0 10px 48px rgba(37, 34, 30, 0.08)',
    '--app-scrollbar-thumb': '#b8b5b1',
  },
  dark: {
    '--mantine-color-text': '#f7f2ed',
    '--mantine-color-dimmed': '#b5ada4',
    '--mantine-color-anchor': '#8fc0ee',
    '--mantine-color-default-color': '#f7f2ed',
    '--mantine-color-default-border': '#3f3933',
    '--mantine-color-default-hover': '#2c2825',
    '--mantine-color-placeholder': '#938a82',
    '--mantine-color-border': '#3f3933',
    '--mantine-color-border-subtle': '#342f2b',
    '--mantine-color-border-input': '#3f3933',
    '--mantine-color-success': '#9cc277',
    '--mantine-color-error': '#ff8a72',
    '--app-peach-band': '#2b211d',
    '--app-tint-mint': '#1f2c27',
    '--app-tint-peach': '#32251f',
    '--app-tint-butter': '#302b1d',
    '--app-idle': '#23201d',
    '--app-fill-subtle': '#2c2825',
    '--app-hairline': '#3f3933',
    '--app-hairline-soft': '#342f2b',
    '--app-ink': '#f7f2ed',
    '--app-ink-muted': '#b5ada4',
    '--app-link': '#8fc0ee',
    '--app-accent-coral': '#ff9c83',
    '--app-accent-sage': '#9cc277',
    '--app-accent-teal': '#93c2bf',
    '--app-accent-orange': '#f3b27e',
    '--app-tag-orange-bg': '#3a2a1e',
    '--app-tag-orange-ink': '#f3b27e',
    '--app-tag-sage-bg': '#263222',
    '--app-tag-sage-ink': '#b7d9ae',
    '--app-peach-lip': '#a34e3a',
    '--app-card-bg': '#24211e',
    '--app-card-border': '#342f2b',
    '--app-shadow-float':
      '0 14px 24px -12px rgba(0, 0, 0, 0.5), 0 10px 48px rgba(0, 0, 0, 0.35)',
    '--app-scrollbar-thumb': '#5a544e',
  },
});
