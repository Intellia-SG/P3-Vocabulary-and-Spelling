import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('src/utils/audioMap')) {
            return 'audio-map';
          }
          if (id.includes('src/data/curriculumLessons') || id.includes('src/data/v01PilotData')) {
            return 'curriculum-data';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
  },
});
