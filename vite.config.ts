import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    esbuild: {
        jsx: 'automatic',
    },
    resolve: {
        preserveSymlinks: true,
        alias: {
            '@VinSystems/ui-views-js': path.resolve(__dirname, '../../library/npm/ui-views-js/src'),
            '@tanstack/react-query': path.resolve(__dirname, './node_modules/@tanstack/react-query'),
            'ziggy-js': path.resolve(__dirname, './vendor/tightenco/ziggy/dist/index.esm.js'),
        },
    },
    ssr: {
        noExternal: ['ziggy-js', 'react-spinners'],
    },
});
