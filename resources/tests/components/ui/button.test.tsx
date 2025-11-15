import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { Search } from 'lucide-react';
import Button from '@/components/ui/button';

describe('Button Component', () => {
    it('renders button with text', () => {
        render(<Button>Click me</Button>);

        const button = screen.getByRole('button', { name: /click me/i });
        expect(button).toBeInTheDocument();
    });

    it('executes onClick when clicked', async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(<Button onClick={handleClick}>Click me</Button>);

        const button = screen.getByRole('button', { name: /click me/i });
        await user.click(button);

        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('renders with icon', () => {
        render(<Button icon={Search}>Search</Button>);

        const button = screen.getByRole('button', { name: /search/i });
        expect(button).toBeInTheDocument();
        expect(button.querySelector('svg')).toBeInTheDocument();
    });

    it('applies custom className', () => {
        render(<Button className="bg-red-500">Custom</Button>);

        const button = screen.getByRole('button', { name: /custom/i });
        expect(button).toHaveClass('bg-red-500');
    });

    it('is disabled when disabled=true', () => {
        render(<Button disabled>Disabled</Button>);

        const button = screen.getByRole('button', { name: /disabled/i });
        expect(button).toBeDisabled();
    });

    it('does not execute onClick when disabled', async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(<Button onClick={handleClick} disabled>Disabled</Button>);

        const button = screen.getByRole('button', { name: /disabled/i });
        await user.click(button);

        expect(handleClick).not.toHaveBeenCalled();
    });
});
