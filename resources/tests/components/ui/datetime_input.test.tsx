import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DateTimeInput from '@/components/ui/datetime_input';

describe('DateTimeInput', () => {
    it('should render date and time inputs', () => {
        render(<DateTimeInput value="" name="datetime" onChange={vi.fn()} />);

        const inputs = screen.getAllByDisplayValue('');
        expect(inputs.length).toBeGreaterThanOrEqual(2);
    });

    it('should display formatted date and time from value', () => {
        const datetime = '2024-01-15T14:30:00';
        render(<DateTimeInput value={datetime} name="datetime" onChange={vi.fn()} />);

        expect(screen.getByDisplayValue('2024-01-15')).toBeInTheDocument();
        expect(screen.getByDisplayValue('14:30')).toBeInTheDocument();
    });

    it('should render date input with correct attributes', () => {
        render(<DateTimeInput value="2024-01-15T14:30:00" name="datetime" onChange={vi.fn()} />);

        const dateInput = screen.getByDisplayValue('2024-01-15') as HTMLInputElement;
        expect(dateInput).toHaveAttribute('type', 'date');
        expect(dateInput).toHaveAttribute('name', 'date');
    });

    it('should render time input with correct attributes', () => {
        render(<DateTimeInput value="2024-01-15T14:30:00" name="datetime" onChange={vi.fn()} />);

        const timeInput = screen.getByDisplayValue('14:30') as HTMLInputElement;
        expect(timeInput).toHaveAttribute('type', 'time');
        expect(timeInput).toHaveAttribute('name', 'time');
    });

    it('should apply error styling when error is true', () => {
        const { container } = render(
            <DateTimeInput value="2024-01-15T14:30:00" name="datetime" onChange={vi.fn()} error={true} />
        );

        const inputs = container.querySelectorAll('input');
        inputs.forEach((input) => { expect(input).toHaveClass('border-red-500'); });
    });
});
