import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
    cleanup();
});

(global as any).route = (name: string, params?: any) => {
    return `/${name}${params ? '?' + new URLSearchParams(params).toString() : ''}`;
};
