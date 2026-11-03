module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { night: '#0B1E3F', 'night-deep': '#07142B', cobalt: '#163A6B', starlight: '#F2EBD3', sky: '#B9C9E4', star: '#F2C94C', moon: '#F5D76E' },
      fontFamily: { sans: ['var(--f-sans)', 'sans-serif'], mono: ['var(--f-mono)', 'monospace'] },
    },
  },
};
