/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      typography: {
        DEFAULT: {
          css: {
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
            code: {
              backgroundColor: 'rgb(246 248 250)',
              border: '1px solid rgb(208 215 222)',
              borderRadius: '4px',
              paddingLeft: '0.4em',
              paddingRight: '0.4em',
              paddingTop: '0.15em',
              paddingBottom: '0.15em',
              fontWeight: '400',
            },
          },
        },
        invert: {
          css: {
            code: {
              backgroundColor: 'rgb(22 27 34)',
              border: '1px solid rgb(48 54 61)',
            },
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
