/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        midnight: {
          950: '#050810',
          900: '#070B14',
          850: '#0B1120',
          800: '#10182B',
          700: '#182238',
        },
        electric: {
          purple: '#8B5CF6',
          violet: '#A855F7',
          cyan: '#06B6D4',
          glow: '#22D3EE',
        },
      },
      boxShadow: {
        'glow-violet': '0 0 32px -6px rgba(139, 92, 246, 0.45)',
        'glow-cyan': '0 0 32px -6px rgba(6, 182, 212, 0.4)',
        'glass': '0 20px 50px -15px rgba(2, 6, 23, 0.75)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: 0.55 },
          '50%': { opacity: 0.95 },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
