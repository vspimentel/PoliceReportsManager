import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import CheckboxLabel from '@/components/ui/checkbox-label';

describe('CheckboxLabel Component', () => {
    it('renders checkbox with label', () => {
        render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test-checkbox" />
                <CheckboxLabel.Label htmlFor="test-checkbox">
                    Accept terms
                </CheckboxLabel.Label>
            </CheckboxLabel>
        );

        expect(screen.getByText('Accept terms')).toBeInTheDocument();
        expect(screen.getByRole('checkbox')).toBeInTheDocument();
    });

    it('changes state when clicked', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" name="test" onChange={onChange} />
                <CheckboxLabel.Label htmlFor="test">Test</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        const checkbox = screen.getByRole('checkbox');
        await user.click(checkbox);

        expect(onChange).toHaveBeenCalled();
    });

    it('can be checked by default', () => {
        render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" defaultValue={true} />
                <CheckboxLabel.Label htmlFor="test">Test</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).toBeChecked();
    });

    it('can be controlled with value', () => {
        const { rerender } = render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" value={false} />
                <CheckboxLabel.Label htmlFor="test">Test</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        expect(screen.getByRole('checkbox')).not.toBeChecked();

        rerender(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" value={true} />
                <CheckboxLabel.Label htmlFor="test">Test</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        expect(screen.getByRole('checkbox')).toBeChecked();
    });

    it('label toggles checkbox when clicked', async () => {
        const user = userEvent.setup();

        render(
            <CheckboxLabel>
                <CheckboxLabel.Box id="test" />
                <CheckboxLabel.Label htmlFor="test">Click on label</CheckboxLabel.Label>
            </CheckboxLabel>
        );

        const checkbox = screen.getByRole('checkbox');
        const label = screen.getByText('Click on label');

        expect(checkbox).not.toBeChecked();
        await user.click(label);
        expect(checkbox).toBeChecked();
    });
});
