import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Select from '@/components/ui/select';

describe('Select', () => {
    it('should render select element', () => {
        render(
            <Select>
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    it('should render options', () => {
        render(
            <Select>
                <Select.Option value="1">Option 1</Select.Option>
                <Select.Option value="2">Option 2</Select.Option>
                <Select.Option value="3">Option 3</Select.Option>
            </Select>
        );

        expect(screen.getByRole('option', { name: 'Option 1' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Option 2' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Option 3' })).toBeInTheDocument();
    });

    it('should handle value changes', async () => {
        const handleChange = vi.fn();
        const user = userEvent.setup();

        render(
            <Select onChange={handleChange}>
                <Select.Option value="1">Option 1</Select.Option>
                <Select.Option value="2">Option 2</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox');
        await user.selectOptions(select, '2');

        expect(handleChange).toHaveBeenCalled();
    });

    it('should display selected value', async () => {
        const user = userEvent.setup();

        render(
            <Select>
                <Select.Option value="1">Option 1</Select.Option>
                <Select.Option value="2">Option 2</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox') as HTMLSelectElement;
        await user.selectOptions(select, '2');

        expect(select.value).toBe('2');
    });

    it('should be disabled when disabled prop is true', () => {
        render(
            <Select disabled>
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        expect(screen.getByRole('combobox')).toBeDisabled();
    });

    it('should apply error styles when error is true', () => {
        render(
            <Select error={true}>
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox');
        expect(select).toHaveClass('border-red-500');
        expect(select).toHaveClass('focus-visible:ring-red-500');
    });

    it('should apply custom className', () => {
        render(
            <Select className="custom-class">
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        expect(screen.getByRole('combobox')).toHaveClass('custom-class');
    });

    it('should render chevron down icon', () => {
        const { container } = render(
            <Select>
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('should apply error style to icon when error is true', () => {
        const { container } = render(
            <Select error>
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        const iconWrapper = container.querySelector('.absolute');
        expect(iconWrapper).toHaveClass('text-red-500');
    });

    it('should pass through HTML select attributes', () => {
        render(
            <Select name="test-select" id="test-id">
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox');
        expect(select).toHaveAttribute('name', 'test-select');
        expect(select).toHaveAttribute('id', 'test-id');
    });
});
