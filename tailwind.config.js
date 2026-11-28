/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Prototype palette — industrial aerospace
        ink: '#17191a',
        paper: '#efeee8',
        muted: '#d4d8d7',
        accent: '#D4AF37',
        'accent-light': '#E5C76B',
        'accent-soft': '#F0D48A',
        line: '#ffffff26',
        'dark-bg': '#17191a',
        'dark-surface': '#111314',
        'dark-elevated': '#22282b',
        'dark-border': '#ffffff26',
        'arch-bg': '#1a1c1d',
        workbench: '#e8e7df',
        'workbench-ink': '#1a1c1d',
        'workbench-muted': '#3f4540',
        closing: '#0C2340',
        'nd-blue': '#0C2340',
        // VIO / mapping instrumentation (reserved)
        vio: '#b7ff25',
        'vio-pale': '#d8ff92',
        'vio-soft': '#c1f980',
        mint: '#7ff7e1',
        'mapped-gray': '#9ec1c0',
        copper: '#b87333',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        headline: '-0.055em',
        tech: '0.1em',
        label: '0.12em',
      },
      borderRadius: {
        none: '0',
      },
      transitionTimingFunction: {
        control: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
        'slide-up': 'slideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
