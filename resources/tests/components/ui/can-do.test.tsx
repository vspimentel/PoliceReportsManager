import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CanDo from '@/components/ui/can-do';
import * as useAuth from '@/lib/hooks/use-auth';

vi.mock('@/lib/hooks/use-auth');

describe('CanDo', () => {
    it('should render children when user has permission', () => {
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canDo: vi.fn(() => true),
            hasAnyPermissionTo: vi.fn(() => true),
        } as any);

        render(
            <CanDo permission="create-report">
                <div>Protected Content</div>
            </CanDo>
        );

        expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should not render children when user does not have permission', () => {
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canDo: vi.fn(() => false),
            hasAnyPermissionTo: vi.fn(() => false),
        } as any);

        render(
            <CanDo permission="create-report">
                <div>Protected Content</div>
            </CanDo>
        );

        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('should use canDo when unit is provided', () => {
        const canDo = vi.fn(() => true);
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canDo: canDo,
            hasAnyPermissionTo: vi.fn(),
        } as any);

        render(
            <CanDo permission="create-report" unit="felcc">
                <div>Content</div>
            </CanDo>
        );

        expect(canDo).toHaveBeenCalledWith('create-report', 'felcc');
    });

    it('should use hasAnyPermissionTo when unit is not provided', () => {
        const hasAnyPermissionTo = vi.fn(() => true);
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canDo: vi.fn(),
            hasAnyPermissionTo: hasAnyPermissionTo,
        } as any);

        render(
            <CanDo permission="view-dashboard">
                <div>Content</div>
            </CanDo>
        );

        expect(hasAnyPermissionTo).toHaveBeenCalledWith('view-dashboard');
    });

    it('should render fallback when provided and no permission', () => {
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canDo: vi.fn(() => false),
            hasAnyPermissionTo: vi.fn(() => false),
        } as any);

        render(
            <CanDo permission="create-report" fallback={<div>No Permission</div>}>
                <div>Protected Content</div>
            </CanDo>
        );

        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
        expect(screen.getByText('No Permission')).toBeInTheDocument();
    });
});
