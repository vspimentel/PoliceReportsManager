import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import Modal from '@/components/ui/modal';
import * as usePageContext from '@/lib/hooks/use-page-context';

vi.mock('@/lib/hooks/use-page-context');

describe('Modal', () => {
    beforeEach(() => {
        vi.spyOn(usePageContext, 'usePageContext').mockReturnValue({
            setScrollbarHidden: vi.fn(),
        } as any);
    });

    it('should render children when show is true', () => {
        render(
            <Modal show={true}>
                <div>Modal Content</div>
            </Modal>
        );

        expect(screen.getByText('Modal Content')).toBeInTheDocument();
    });

    it('should not render children when show is false', () => {
        render(
            <Modal show={false}>
                <div>Modal Content</div>
            </Modal>
        );

        expect(screen.queryByText('Modal Content')).not.toBeInTheDocument();
    });

    it('should call onClose when close button is clicked', async () => {
        const handleClose = vi.fn();
        const user = userEvent.setup();

        const { container } = render(
            <Modal show={true} onClose={handleClose}>
                <div>Modal Content</div>
            </Modal>
        );

        const icon = container.querySelector('svg');
        const closeButton = icon?.parentElement;
        await user.click(closeButton!);

        expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('should apply custom className', () => {
        render(
            <Modal show={true} className="custom-class">
                <div>Modal Content</div>
            </Modal>
        );

        const modalContent = document.querySelector('.custom-class');
        expect(modalContent).toBeInTheDocument();
    });

    it('should apply correct maxWidth class', () => {
        const { rerender } = render(
            <Modal show={true} maxWidth="sm">
                <div>Content</div>
            </Modal>
        );

        let dialog = document.querySelector('.sm\\:max-w-sm');
        expect(dialog).toBeInTheDocument();

        rerender(
            <Modal show={true} maxWidth="2xl">
                <div>Content</div>
            </Modal>
        );

        dialog = document.querySelector('.sm\\:max-w-2xl');
        expect(dialog).toBeInTheDocument();
    });

    it('should call setScrollbarHidden when show changes', () => {
        const mockSetScrollbarHidden = vi.fn();
        vi.spyOn(usePageContext, 'usePageContext').mockReturnValue({
            setScrollbarHidden: mockSetScrollbarHidden,
        } as any);

        const { rerender } = render(
            <Modal show={false}>
                <div>Content</div>
            </Modal>
        );

        expect(mockSetScrollbarHidden).toHaveBeenCalledWith(false);

        rerender(
            <Modal show={true}>
                <div>Content</div>
            </Modal>
        );

        expect(mockSetScrollbarHidden).toHaveBeenCalledWith(true);
    });
});
