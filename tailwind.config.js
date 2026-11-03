module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { espresso: '#1F160F', 'espresso-deep': '#160F0A', coffee: '#2A1E15', papyrus: '#EFE6D2', sand: '#D4C5AC', copper: '#C98652', 'gold-ochre': '#E0A86A' },
      fontFamily: { sans: ['var(--f-sans)', 'sans-serif'], mono: ['var(--f-mono)', 'monospace'] },
    },
  },
};
