import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import CheckboxLabel from '@/components/ui/checkbox-label';

describe('CheckboxLabel', () => {
    it('should render checkbox with label', () => {
        render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" name="test" />
                <CheckboxLabel.Label htmlFor="test">Test Label</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        expect(screen.getByLabelText('Test Label')).toBeInTheDocument();
        expect(screen.getByRole('checkbox')).toBeInTheDocument();
    });

    it('should be checked when value is true', () => {
        render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" name="test" value={true} />
                <CheckboxLabel.Label htmlFor="test">Test</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        expect(screen.getByRole('checkbox')).toBeChecked();
    });

    it('should be unchecked when value is false', () => {
        render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" name="test" value={false} />
                <CheckboxLabel.Label htmlFor="test">Test</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        expect(screen.getByRole('checkbox')).not.toBeChecked();
    });

    it('should call onChange when clicked', async () => {
        const handleChange = vi.fn();
        const user = userEvent.setup();

        render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" name="test" value={false} onChange={handleChange} />
                <CheckboxLabel.Label htmlFor="test">Test</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        await user.click(screen.getByRole('checkbox'));

        expect(handleChange).toHaveBeenCalled();
    });
});
