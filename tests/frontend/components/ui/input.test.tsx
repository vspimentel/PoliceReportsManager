import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { Search } from 'lucide-react';
import Input from '@/components/ui/input';

describe('Input Component', () => {
    it('renders input correctly', () => {
        render(<Input placeholder="Type something" />);

        const input = screen.getByPlaceholderText('Type something');
        expect(input).toBeInTheDocument();
    });

    it('accepts initial value', () => {
        render(<Input defaultValue="Initial value" />);

        const input = screen.getByDisplayValue('Initial value');
        expect(input).toBeInTheDocument();
    });

    it('updates value when user types', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        render(<Input onChange={onChange} />);

        const input = screen.getByRole('textbox');
        await user.type(input, 'Hello');

        expect(onChange).toHaveBeenCalled();
        expect(input).toHaveValue('Hello');
    });

    it('renders with icon', () => {
        render(<Input icon={Search} />);

        const input = screen.getByRole('textbox');
        const container = input.parentElement;

        expect(container?.querySelector('svg')).toBeInTheDocument();
    });

    it('applies error styles', () => {
        render(<Input error={true} />);

        const input = screen.getByRole('textbox');
        expect(input).toHaveClass('border-red-500');
    });

    it('is disabled when disabled=true', () => {
        render(<Input disabled />);

        const input = screen.getByRole('textbox');
        expect(input).toBeDisabled();
    });

    it('applies custom className', () => {
        render(<Input className="custom-class" />);

        const container = screen.getByRole('textbox').parentElement;
        expect(container).toHaveClass('custom-class');
    });

    it('supports different input types', () => {
        const { rerender } = render(<Input type="email" />);
        expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');

        rerender(<Input type="password" />);
        expect(document.querySelector('input[type="password"]')).toBeInTheDocument();

        rerender(<Input type="number" />);
        expect(document.querySelector('input[type="number"]')).toBeInTheDocument();
    });
});
