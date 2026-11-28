import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The API lives in api/ as Vercel functions. To use it while developing,
// run `vercel dev` (port 3000) and `npm run dev` side by side: /api is
// forwarded there.
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            '/api': 'http://localhost:3000',
        },
    },
    build: {
        // Same folder as the former Create React App build, so the Vercel
        // project settings keep working unchanged.
        outDir: 'build',
    },
});
