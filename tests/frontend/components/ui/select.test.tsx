import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import Select from '@/components/ui/select';

describe('Select Component', () => {
    it('renders select with options', () => {
        render(
            <Select>
                <Select.Option value="">Select</Select.Option>
                <Select.Option value="1">Option 1</Select.Option>
                <Select.Option value="2">Option 2</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox');
        expect(select).toBeInTheDocument();
        expect(screen.getByText('Select')).toBeInTheDocument();
        expect(screen.getByText('Option 1')).toBeInTheDocument();
        expect(screen.getByText('Option 2')).toBeInTheDocument();
    });

    it('changes value when an option is selected', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        render(
            <Select onChange={onChange}>
                <Select.Option value="">Select</Select.Option>
                <Select.Option value="1">Option 1</Select.Option>
                <Select.Option value="2">Option 2</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox');
        await user.selectOptions(select, '1');

        expect(onChange).toHaveBeenCalled();
        expect(select).toHaveValue('1');
    });

    it('accepts initial value with defaultValue', () => {
        render(
            <Select defaultValue="2">
                <Select.Option value="1">Option 1</Select.Option>
                <Select.Option value="2">Option 2</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox');
        expect(select).toHaveValue('2');
    });

    it('can be controlled with value', () => {
        const { rerender } = render(
            <Select value="1" onChange={() => { }}>
                <Select.Option value="1">Option 1</Select.Option>
                <Select.Option value="2">Option 2</Select.Option>
            </Select>
        );

        expect(screen.getByRole('combobox')).toHaveValue('1');

        rerender(
            <Select value="2" onChange={() => { }}>
                <Select.Option value="1">Option 1</Select.Option>
                <Select.Option value="2">Option 2</Select.Option>
            </Select>
        );

        expect(screen.getByRole('combobox')).toHaveValue('2');
    });

    it('applies error styles', () => {
        render(
            <Select error={true}>
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox');
        expect(select).toHaveClass('border-red-500');
    });

    it('is disabled when disabled=true', () => {
        render(
            <Select disabled>
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        const select = screen.getByRole('combobox');
        expect(select).toBeDisabled();
    });

    it('shows ChevronDown icon', () => {
        render(
            <Select>
                <Select.Option value="1">Option 1</Select.Option>
            </Select>
        );

        const container = screen.getByRole('combobox').parentElement;
        expect(container?.querySelector('svg')).toBeInTheDocument();
    });
});
