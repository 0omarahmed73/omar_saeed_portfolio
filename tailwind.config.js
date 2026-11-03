module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { espresso: '#2A1E15', 'espresso-deep': '#1F160F', coffee: '#3A2A1E', papyrus: '#EFE6D2', sand: '#D4C5AC', copper: '#C98652', 'gold-ochre': '#E0A86A' },
      fontFamily: { sans: ['var(--f-sans)', 'sans-serif'], mono: ['var(--f-mono)', 'monospace'] },
    },
  },
};
