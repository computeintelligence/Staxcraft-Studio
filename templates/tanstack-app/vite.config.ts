import { defineConfig } from 'vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import viteReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import tsconfigPaths from 'vite-tsconfig-paths';

// `npm run build` emits dist/client (static assets, upload to R2 under
// builds/{appId}/{deploymentId}/client/) and dist/server (the Worker bundle,
// upload to the Workers for Platforms dispatch namespace).
export default defineConfig({
  server: { port: 3000, host: true },
  plugins: [
    tsconfigPaths(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    // Generates src/routeTree.gen.ts from src/routes (never edit that file by hand).
    tanstackRouter({ target: 'react' }),
    tanstackStart(),
    viteReact(),
    tailwindcss(),
  ],
});
