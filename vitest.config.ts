import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [react()],
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./resources/tests/setup.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text'],
            exclude: ['node_modules/', 'tests/', '**/*.d.ts', '**/*.config.*', '**/mockData/**', 'dist/'],
        },
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './resources/js'),
            '@VinSystems/ui-views-js': path.resolve(__dirname, '../../library/npm/ui-views-js/src'),
            '@tanstack/react-query': path.resolve(__dirname, './node_modules/@tanstack/react-query'),
            '@inertiajs/react': path.resolve(__dirname, './node_modules/@inertiajs/react'),
        },
    },
});
