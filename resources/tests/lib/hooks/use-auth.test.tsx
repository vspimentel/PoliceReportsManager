import { usePage } from '@inertiajs/react';
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '@/lib/hooks/use-auth';

vi.mock('@inertiajs/react', () => ({
    usePage: vi.fn(),
}));

describe('useAuth', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });
    const user = {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        roles: [{
            name: 'admin',
            unit: { name: 'central' },
            permissions: [{ name: 'view-reports', unit: { name: 'central' } }]
        }],
        permissions: [{ name: 'edit-users', unit: { name: 'central' } }],
        active_temporary_permissions: [],
        logs: [],
    };

    const userWithTempPerms = {
        ...user,
        active_temporary_permissions: [
            {
                permission: { name: 'delete-reports', unit: { name: 'felcc' } },
                target_id: 123,
                target_type: 'App\\Models\\Report',
            },
        ],
    };

    const report = {
        id: 123,
        report_code: '12345678',
        report_unit: 'felcc',
    };

    const person = {
        id: 456,
        ci: '12345678',
        units: [{ unit: 'felcc' }],
    };

    const targetUser = {
        id: 789,
        email: 'user@example.com',
        roles: [{ unit: { name: 'felcc' } }],
    };

    it('should return user from page props', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.user).toEqual(user);
    });

    it('should return null when no user is authenticated', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: null },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.user).toBeNull();
    });

    it('should check if user has unit permission', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.hasUnitPermission('view-reports', 'central')).toBe(true);
        expect(result.current.hasUnitPermission('edit-users', 'central')).toBe(true);
        expect(result.current.hasUnitPermission('view-reports', 'felcc')).toBe(false);
        expect(result.current.hasUnitPermission('other-permission', 'central')).toBe(false);
    });

    it('should check if user has any permission', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.hasAnyPermissionTo('view-reports')).toBe(true);
        expect(result.current.hasAnyPermissionTo('edit-users')).toBe(true);
        expect(result.current.hasAnyPermissionTo('other-permission')).toBe(false);
    });

    it('should return all permissions', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        const permissions = result.current.allPermissions ? result.current.allPermissions() : [];
        expect(permissions).toEqual([
            { name: 'view-reports', unit: 'central' },
            { name: 'edit-users', unit: 'central' },
        ]);
    });

    it('should return empty permissions when no user', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: null },
            },
        });

        const { result } = renderHook(() => useAuth());
        const permissions = result.current.allPermissions ? result.current.allPermissions() : [];
        expect(permissions).toEqual([]);
    });

    it('should return all temporary permissions', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: userWithTempPerms },
            },
        });

        const { result } = renderHook(() => useAuth());
        const tempPerms = result.current.allTemporaryPermissions ? result.current.allTemporaryPermissions() : [];
        expect(tempPerms).toEqual([
            { name: 'delete-reports', unit: 'felcc', target: 123, type: 'App\\Models\\Report' },
        ]);
    });

    it('should check if user has temporary permission', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: userWithTempPerms },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.hasTemporaryPermission('delete-reports', 'felcc', 123, 'Report')).toBe(true);
        expect(result.current.hasTemporaryPermission('delete-reports', 'felcc')).toBe(true);
        expect(result.current.hasTemporaryPermission('delete-reports', 'felcc', 456, 'Report')).toBe(false);
        expect(result.current.hasTemporaryPermission('other-permission', 'felcc')).toBe(false);
    });

    it('should check if user can do action with unit permission', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.canDo('view-reports', 'central')).toBe(true);
        expect(result.current.canDo('edit-users', 'central')).toBe(true);
    });

    it('should check if user can do action with temporary permission', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: userWithTempPerms },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.canDo('delete-reports', 'felcc', 123, 'Report')).toBe(true);
        expect(result.current.canDo('delete-reports', 'felcc')).toBe(true);
    });

    it('should identify report resource', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.isReport(report as any)).toBe(true);
        expect(result.current.isReport(person as any)).toBe(false);
        expect(result.current.isReport(targetUser as any)).toBe(false);
    });

    it('should identify person resource', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.isPerson(person as any)).toBe(true);
        expect(result.current.isPerson(report as any)).toBe(false);
        expect(result.current.isPerson(targetUser as any)).toBe(false);
    });

    it('should identify user resource', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.isUser(targetUser as any)).toBe(true);
        expect(result.current.isUser(report as any)).toBe(false);
        expect(result.current.isUser(person as any)).toBe(false);
    });

    it('should get resource units for report', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.getResourceUnits(report as any)).toEqual(['felcc']);
    });

    it('should get resource units for person', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.getResourceUnits(person as any)).toEqual(['felcc']);
    });

    it('should get resource units for user', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.getResourceUnits(targetUser as any)).toEqual(['felcc']);
    });

    it('should get resource type', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.getResourceType(report as any)).toBe('Report');
        expect(result.current.getResourceType(person as any)).toBe('Person');
        expect(result.current.getResourceType(targetUser as any)).toBe('User');
    });

    it('should check if user can access report', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: userWithTempPerms },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.canAccess('delete-reports', report as any)).toBe(true);
    });

    it('should check if user cannot access resource without permission', () => {
        (usePage as any).mockReturnValue({
            props: {
                auth: { user: user },
            },
        });

        const { result } = renderHook(() => useAuth());
        expect(result.current.canAccess('delete-reports', report as any)).toBe(false);
    });
});
