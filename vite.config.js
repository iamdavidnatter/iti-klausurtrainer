import { defineConfig } from 'vite';

export default defineConfig({
  // The archived ITI scans in public/ are not assets of the DBD trainer.
  publicDir: false,
});
