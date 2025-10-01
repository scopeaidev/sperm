import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design System Colors
        'hot-pink': '#EB57A4',
        'accent-yellow': '#FFD447',
        'cyan': '#42C6F0',
        'ink': '#1B1B1F',
        'bg-gradient-start': '#BBA6FF',
        'bg-gradient-end': '#7AD3FF',
      },
      borderRadius: {
        'ds': '24px',
        'ds-pill': '9999px',
      },
      boxShadow: {
        'ds-low': '0 4px 8px rgba(0, 0, 0, 0.12), 0 2px 4px rgba(0, 0, 0, 0.08)',
        'ds-medium': '0 6px 12px rgba(0, 0, 0, 0.15), 0 3px 6px rgba(0, 0, 0, 0.1)',
        'ds-high': '0 8px 16px rgba(0, 0, 0, 0.18), 0 4px 8px rgba(0, 0, 0, 0.12)',
      },
      fontSize: {
        'ds-heading': ['1.5rem', { fontWeight: '700', textTransform: 'uppercase' }],
        'ds-label': ['1rem', { fontWeight: '500', textTransform: 'uppercase' }],
      },
      spacing: {
        'ds-grid': '12px',
        'ds-padding': '24px',
        'ds-spacing': '32px',
      },
      backgroundImage: {
        'ds-gradient': 'linear-gradient(135deg, #BBA6FF 0%, #7AD3FF 100%)',
        'ds-gloss': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
      },
      animation: {
        'ds-pulse': 'pulse 1s infinite',
        'ds-glow': 'glow 2s ease-in-out infinite',
        'ds-hover-lift': 'hover-lift 0.2s ease',
        'ds-active-scale': 'active-scale 0.1s ease',
      },
      keyframes: {
        'hover-lift': {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-2px)' },
        },
        'active-scale': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(0.98)' },
        },
        'glow': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(255, 255, 255, 0.2)' },
          '50%': { boxShadow: '0 0 20px rgba(255, 255, 255, 0.4)' },
        },
      },
      fontFamily: {
        'ds-sans': ['system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
