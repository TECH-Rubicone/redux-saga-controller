// outsource dependencies
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 4000 },
  build: { outDir: 'build' },
  // NOTE single copy of shared libraries even if "redux-saga-controller" is linked locally
  resolve: { dedupe: ['react', 'react-dom', 'react-redux', 'redux', 'redux-saga'] },
});
