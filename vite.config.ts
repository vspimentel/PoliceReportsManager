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
            '@inertiajs/react': path.resolve(__dirname, './node_modules/@inertiajs/react'),
        },
    },
    build: {
        //rollupOptions: { external: ['react', 'react-dom', 'axios', '@tanstack/react-query', '@inertiajs/react'] },
    },
});
