import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Search } from 'lucide-react';
import Input from '@/components/ui/input';

describe('Input', () => {
    it('should render input element', () => {
        render(<Input />);
        expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('should apply custom className to wrapper', () => {
        const { container } = render(<Input className="custom-class" />);
        expect(container.firstChild).toHaveClass('custom-class');
    });

    it('should apply custom className to input', () => {
        render(<Input inputClassname="custom-class" />);
        const input = screen.getByRole('textbox');
        expect(input).toHaveClass('custom-class');
    });

    it('should handle value changes', async () => {
        const handleChange = vi.fn();
        const user = userEvent.setup();

        render(<Input onChange={handleChange} />);
        const input = screen.getByRole('textbox');

        await user.type(input, 'test');
        expect(handleChange).toHaveBeenCalled();
    });

    it('should display value', () => {
        render(<Input value="test" readOnly />);
        expect(screen.getByRole('textbox')).toHaveValue('test');
    });

    it('should render with icon', () => {
        const { container } = render(<Input icon={Search} />);
        expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('should be disabled when disabled prop is true', () => {
        render(<Input disabled={true} />);
        expect(screen.getByRole('textbox')).toBeDisabled();
    });

    it('should apply error styles when error is true', () => {
        render(<Input error={true} />);
        const input = screen.getByRole('textbox');
        expect(input).toHaveClass('border-red-500');
        expect(input).toHaveClass('input-error');
    });

    it('should apply error styles to icon when error is true', () => {
        const { container } = render(<Input icon={Search} error />);
        const iconWrapper = container.querySelector('.absolute');
        expect(iconWrapper).toHaveClass('text-red-500');
    });

    it('should handle different input types', () => {
        const { rerender } = render(<Input type="text" />);
        expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text');

        rerender(<Input type="email" />);
        expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');

        rerender(<Input type="password" />);
        const passwordInput = document.querySelector('input[type="password"]');
        expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('should pass through HTML input attributes', () => {
        render(<Input placeholder="Enter text" name="test-input" id="test-id" />);
        const input = screen.getByRole('textbox');
        expect(input).toHaveAttribute('placeholder', 'Enter text');
        expect(input).toHaveAttribute('name', 'test-input');
        expect(input).toHaveAttribute('id', 'test-id');
    });
});
