import type { Config } from 'tailwindcss';

/**
 * Design tokens for the Inference Guard console.
 *
 * Colors are defined as CSS variables (see src/index.css) so light and dark
 * themes switch cleanly; Tailwind only maps names to the variables. The
 * values mirror the design spec: zinc neutrals, indigo primary (#4f46e5
 * light / #818cf8 dark), semantic ok/bad/alt, radius 8 for controls and 12
 * for cards, Inter for text and JetBrains Mono for numbers.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'var(--c-bg)',
        card: 'var(--c-card)',
        fg: 'var(--c-fg)',
        mut: 'var(--c-mut)',
        line: 'var(--c-line)',
        pri: {
          DEFAULT: 'var(--c-pri)',
          hover: 'var(--c-pri-hover)',
          active: 'var(--c-pri-active)',
          contrast: 'var(--c-onpri)',
        },
        ok: 'var(--c-ok)',
        bad: 'var(--c-bad)',
        alt: 'var(--c-alt)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ["'JetBrains Mono'", 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '8px',
        card: '12px',
      },
      minWidth: {
        kpi: '150px',
        panel: '300px',
      },
      minHeight: {
        btn: '44px',
      },
      fontSize: {
        kpi: ['28px', { lineHeight: '1.2', fontWeight: '500' }],
      },
    },
  },
  plugins: [],
} satisfies Config;
