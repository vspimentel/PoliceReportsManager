import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ToggleButton from '@/components/ui/toggle-button';

describe('ToggleButton', () => {
    it('should render children', () => {
        render(
            <ToggleButton>
                <ToggleButton.Option text="Option 1" value="1" />
                <ToggleButton.Option text="Option 2" value="2" />
            </ToggleButton>
        );

        expect(screen.getByText('Option 1')).toBeInTheDocument();
        expect(screen.getByText('Option 2')).toBeInTheDocument();
    });

    it('should select option on click', async () => {
        const user = userEvent.setup();

        render(
            <ToggleButton>
                <ToggleButton.Option text="Option 1" value="1" />
                <ToggleButton.Option text="Option 2" value="2" />
            </ToggleButton>
        );

        await user.click(screen.getByText('Option 2'));
        expect(screen.getByText('Option 2')).toHaveClass('bg-primary-500');
    });

    it('should have default selected option', () => {
        render(
            <ToggleButton defaultSelected="1">
                <ToggleButton.Option text="Option 1" value="1" />
                <ToggleButton.Option text="Option 2" value="2" />
            </ToggleButton>
        );

        expect(screen.getByText('Option 1')).toHaveClass('bg-primary-500');
    });

    it('should call onChange when option is selected', async () => {
        const handleChange = vi.fn();
        const user = userEvent.setup();

        render(
            <ToggleButton onChange={handleChange} name="test">
                <ToggleButton.Option text="Option 1" value="1" />
                <ToggleButton.Option text="Option 2" value="2" />
            </ToggleButton>
        );

        await user.click(screen.getByText('Option 2'));
        expect(handleChange).toHaveBeenCalledWith(
            expect.objectContaining({
                target: expect.objectContaining({
                    name: 'test',
                    value: '2',
                }),
            })
        );
    });

    it('should handle boolean values', async () => {
        const user = userEvent.setup();

        render(
            <ToggleButton defaultSelected={true}>
                <ToggleButton.Option text="SÍ" value={true} />
                <ToggleButton.Option text="NO" value={false} />
            </ToggleButton>
        );

        expect(screen.getByText('SÍ')).toHaveClass('bg-primary-500');

        await user.click(screen.getByText('NO'));
        expect(screen.getByText('NO')).toHaveClass('bg-primary-500');
        expect(screen.getByText('SÍ')).not.toHaveClass('bg-primary-500');
    });

    it('should render in FILTER type style', () => {
        render(
            <ToggleButton type="FILTER">
                <ToggleButton.Option text="Option 1" value="1" />
            </ToggleButton>
        );

        const option = screen.getByText('Option 1');
        expect(option).toHaveClass('border-primary-900');
    });

    it('should be disabled when disabled prop is true', async () => {
        const handleChange = vi.fn();
        const user = userEvent.setup();

        render(
            <ToggleButton disabled={true} onChange={handleChange}>
                <ToggleButton.Option text="Option 1" value="1" />
                <ToggleButton.Option text="Option 2" value="2" />
            </ToggleButton>
        );

        await user.click(screen.getByText('Option 2'));
        expect(handleChange).not.toHaveBeenCalled();
    });

    it('should update selection when defaultSelected changes', () => {
        const { rerender } = render(
            <ToggleButton defaultSelected="1">
                <ToggleButton.Option text="Option 1" value="1" />
                <ToggleButton.Option text="Option 2" value="2" />
            </ToggleButton>
        );

        expect(screen.getByText('Option 1')).toHaveClass('bg-primary-500');

        rerender(
            <ToggleButton defaultSelected="2">
                <ToggleButton.Option text="Option 1" value="1" />
                <ToggleButton.Option text="Option 2" value="2" />
            </ToggleButton>
        );

        expect(screen.getByText('Option 2')).toHaveClass('bg-primary-500');
    });

    it('should apply custom className', () => {
        const { container } = render(
            <ToggleButton className="custom-class">
                <ToggleButton.Option text="Option 1" value="1" />
            </ToggleButton>
        );

        expect(container.firstChild).toHaveClass('custom-class');
    });
});
