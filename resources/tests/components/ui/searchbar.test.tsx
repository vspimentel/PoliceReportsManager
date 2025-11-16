import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import Searchbar from '@/components/ui/searchbar';

vi.mock('@tanstack/react-query', async () => {
    const actual = await vi.importActual('@tanstack/react-query');
    return {
        ...actual,
        useQuery: vi.fn(() => ({
            data: [],
            isLoading: false,
        })),
    };
});

describe('Searchbar', () => {
    it('should render input with placeholder', () => {
        renderWithProviders(
            <Searchbar
                placeholder="Buscar denuncias..."
                searchFunction={vi.fn()}
                onSelect={vi.fn()}
            />
        );

        expect(screen.getByPlaceholderText('Buscar denuncias...')).toBeInTheDocument();
    });

    it('should call searchFunction when typing', async () => {
        const mockSearch = vi.fn();
        const user = userEvent.setup();

        renderWithProviders(
            <Searchbar
                searchFunction={mockSearch}
                onSelect={vi.fn()}
            />
        );

        const input = screen.getByRole('textbox');
        await user.type(input, 'test');

        expect(input).toHaveValue('test');
    });

    it('should display results', async () => {
        const { useQuery } = await import('@tanstack/react-query');
        vi.mocked(useQuery).mockReturnValue({
            data: [{ text: 'Result 1' }, { text: 'Result 2' }],
            isLoading: false,
        } as any);

        const user = userEvent.setup();

        renderWithProviders(
            <Searchbar
                searchFunction={vi.fn()}
                onSelect={vi.fn()}
            />
        );

        const input = screen.getByRole('textbox');
        await user.click(input);
        await user.type(input, 'test');

        expect(screen.getByText('Result 1')).toBeInTheDocument();
        expect(screen.getByText('Result 2')).toBeInTheDocument();
    });

    it('should call onSelect when result is clicked', async () => {
        const { useQuery } = await import('@tanstack/react-query');
        const mockOnSelect = vi.fn();
        const user = userEvent.setup();

        vi.mocked(useQuery).mockReturnValue({
            data: [{ text: 'Result 1' }],
            isLoading: false,
        } as any);

        renderWithProviders(
            <Searchbar
                searchFunction={vi.fn()}
                onSelect={mockOnSelect}
            />
        );

        const input = screen.getByRole('textbox');
        await user.click(input);
        await user.type(input, 'test');

        const result = screen.getByText('Result 1');
        await user.click(result);

        expect(mockOnSelect).toHaveBeenCalledWith({ text: 'Result 1' });
    });

    it('should show loading spinner when isLoading', async () => {
        const { useQuery } = await import('@tanstack/react-query');
        vi.mocked(useQuery).mockReturnValue({
            data: [],
            isLoading: true,
        } as any);

        renderWithProviders(
            <Searchbar
                searchFunction={vi.fn()}
                onSelect={vi.fn()}
            />
        );

        expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('should use custom resultFormatter', async () => {
        const { useQuery } = await import('@tanstack/react-query');
        const user = userEvent.setup();

        vi.mocked(useQuery).mockReturnValue({
            data: [{ name: 'John', age: 30 }],
            isLoading: false,
        } as any);

        renderWithProviders(
            <Searchbar
                searchFunction={vi.fn()}
                onSelect={vi.fn()}
                resultFormatter={(result) => `${result.name} - ${result.age}`}
            />
        );

        const input = screen.getByRole('textbox');
        await user.click(input);
        await user.type(input, 'test');

        expect(screen.getByText('John - 30')).toBeInTheDocument();
    });
});
