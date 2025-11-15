import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
    cleanup();
});

/* eslint-disable */
// @ts-expect-error
global.route<RouteName> = (name: string, params?: any) => {
    return `/${name}${params ? '?' + new URLSearchParams(params).toString() : ''}`;
};
/* eslint-enable */
