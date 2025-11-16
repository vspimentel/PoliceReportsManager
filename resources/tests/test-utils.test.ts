import { describe, expect, it } from 'vitest';
import { createMockFile, createMockUser, mockInertiaProps } from './test-utils';

describe('Test Utilities', () => {
    describe('createMockUser', () => {
        it('should create a default mock user', () => {
            const user = createMockUser();

            expect(user).toHaveProperty('id');
            expect(user).toHaveProperty('name');
            expect(user).toHaveProperty('email');
            expect(user.roles).toEqual([]);
            expect(user.permissions).toEqual([]);
        });

        it('should merge overrides', () => {
            const user = createMockUser({ name: 'Custom Name', id: 999 });

            expect(user.name).toBe('Custom Name');
            expect(user.id).toBe(999);
            expect(user.email).toBe('test@example.com');
        });
    });

    describe('createMockFile', () => {
        it('should create a mock file with default values', () => {
            const file = createMockFile();

            expect(file.name).toBe('test.txt');
            expect(file.type).toBe('text/plain');
        });

        it('should create a mock file with custom values', () => {
            const file = createMockFile('image.png', 'binary', 'image/png');

            expect(file.name).toBe('image.png');
            expect(file.type).toBe('image/png');
        });
    });

    describe('mockInertiaProps', () => {
        it('should create default inertia props', () => {
            const props = mockInertiaProps();

            expect(props).toHaveProperty('auth');
            expect(props).toHaveProperty('csrf');
            expect(props).toHaveProperty('ziggy');
            expect(props.auth.user).toBeNull();
        });

        it('should merge custom props', () => {
            const customUser = createMockUser();
            const props = mockInertiaProps({
                auth: { user: customUser },
            });

            expect(props.auth.user).toEqual(customUser);
        });
    });
});
