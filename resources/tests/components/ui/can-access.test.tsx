import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CanAccess from '@/components/ui/can-access';
import * as useAuth from '@/lib/hooks/use-auth';

vi.mock('@/lib/hooks/use-auth');

describe('CanAccess', () => {
    const resource = {
        id: 1,
        unit: { id: 1, name: 'FELCC' },
    } as any;

    it('should render children when user has access', () => {
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canAccess: vi.fn(() => true),
        } as any);

        render(
            <CanAccess permission="view" resource={resource}>
                <div>Protected Content</div>
            </CanAccess>
        );

        expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should not render children when user does not have access', () => {
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canAccess: vi.fn(() => false),
        } as any);

        render(
            <CanAccess permission="view" resource={resource}>
                <div>Protected Content</div>
            </CanAccess>
        );

        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('should render fallback when provided and no access', () => {
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canAccess: vi.fn(() => false),
        } as any);

        render(
            <CanAccess permission="view" resource={resource} fallback={<div>No Access</div>}>
                <div>Protected Content</div>
            </CanAccess>
        );

        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
        expect(screen.getByText('No Access')).toBeInTheDocument();
    });

    it('should call canAccess with correct parameters', () => {
        const canAccess = vi.fn(() => true);
        vi.spyOn(useAuth, 'useAuth').mockReturnValue({
            canAccess: canAccess,
        } as any);

        render(
            <CanAccess permission="edit" resource={resource as any}>
                <div>Content</div>
            </CanAccess>
        );

        expect(canAccess).toHaveBeenCalledWith('edit', resource);
    });
});
