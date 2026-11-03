import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design system colors from nilotic_editorial/DESIGN.md
        primary: {
          DEFAULT: '#087F82', // Primary teal
          hover: '#066D70',
          deep: '#07565B',    // Deep teal
        },
        secondary: {
          DEFAULT: '#72A9D5', // Water blue
          hover: '#65A1CB',
        },
        accent: {
          DEFAULT: '#F5B83D', // Gold accent
          hover: '#E5A832',
        },
        surface: {
          page: '#FAF9F6',   // Warm off-white
          card: '#FFFFFF',   // Clean white
          subtle: '#F1F4F2', // Surface subtle
        },
        text: {
          primary: '#253438',    // Main text
          secondary: '#657477',  // Muted text
        },
        border: {
          default: '#E1E8E5',   // Border
          subtle: '#EEF2F0',   // Border subtle
        },
        state: {
          success: '#247A55',
          warning: '#9A6400',
          error: '#B42318',
        },
      },
      borderRadius: {
        sm: '0.25rem',
        DEFAULT: '0.5rem',    // md: 0.75rem in design
        md: '0.75rem',
        lg: '1rem',
        xl: '1.5rem',
        full: '9999px',
      },
      spacing: {
        gutter: '1.5rem',
        'gutter-sm': '1rem',
        'gutter-lg': '2rem',
        margin: '1rem',
        'margin-md': '2rem',
        'margin-lg': '4rem',
        'space-xs': '0.25rem',
        'space-sm': '0.5rem',
        'space-md': '1rem',
        'space-lg': '1.5rem',
        'space-xl': '2.5rem',
      },
      fontFamily: {
        display: ['Cairo', 'IBM Plex Sans Arabic', 'sans-serif'],
        body: ['IBM Plex Sans Arabic', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Consolas', 'Liberation Mono', 'Menlo', 'Courier', 'monospace'],
      },
      fontSize: {
        'display-hero': ['52px', { lineHeight: '65px', fontWeight: '700' }],
        'display-hero-mobile': ['34px', { lineHeight: '44px', fontWeight: '700' }],
        'headline-lg': ['30px', { lineHeight: '40px', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '34px', fontWeight: '600' }],
        'headline-sm': ['20px', { lineHeight: '28px', fontWeight: '700' }],
        'body-lg': ['18px', { lineHeight: '30px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '26px', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '22px', fontWeight: '400' }],
        'label-md': ['14px', { lineHeight: '20px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', fontWeight: '500' }],
      },
      boxShadow: {
        DEFAULT: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      },
    },
  },
  plugins: [
    function({ addUtilities }: any) {
      addUtilities({
        '.text-direction-ltr': {
          direction: 'ltr',
        },
        '.text-direction-rtl': {
          direction: 'rtl',
        },
        '.arabic-text': {
          fontFamily: 'Cairo, IBM Plex Sans Arabic, sans-serif',
          direction: 'rtl',
        },
        '.english-text': {
          fontFamily: 'IBM Plex Sans, sans-serif',
          direction: 'ltr',
        },
      })
    },
  ],
}

export default config