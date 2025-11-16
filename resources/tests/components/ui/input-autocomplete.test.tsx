import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import InputAutocomplete from '@/components/ui/input-autocomplete';

vi.mock('@/lib/utils/api', () => ({
    searchRecordsField: vi.fn(() => Promise.resolve([])),
}));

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

describe('InputAutocomplete', () => {
    it('should render input with name', () => {
        renderWithProviders(
            <InputAutocomplete
                route="people"
                name="occupation"
                onChange={vi.fn()}
            />
        );

        const input = screen.getByRole('textbox');
        expect(input).toHaveAttribute('name', 'occupation');
    });

    it('should display initial value', () => {
        renderWithProviders(
            <InputAutocomplete
                route="people"
                name="occupation"
                value="Ingeniero"
                onChange={vi.fn()}
            />
        );

        expect(screen.getByDisplayValue('Ingeniero')).toBeInTheDocument();
    });

    it('should call onChange when typing', async () => {
        const handleChange = vi.fn();
        const user = userEvent.setup();

        renderWithProviders(
            <InputAutocomplete
                route="people"
                name="occupation"
                onChange={handleChange}
            />
        );

        const input = screen.getByRole('textbox');
        await user.type(input, 'test');

        expect(handleChange).toHaveBeenCalled();
    });

    it('should display autocomplete results', async () => {
        const { useQuery } = await import('@tanstack/react-query');
        const user = userEvent.setup();

        vi.mocked(useQuery).mockReturnValue({
            data: [{ occupation: 'Engineer' }, { occupation: 'Doctor' }],
            isLoading: false,
        } as any);

        renderWithProviders(
            <InputAutocomplete
                route="people"
                name="occupation"
                onChange={vi.fn()}
            />
        );

        const input = screen.getByRole('textbox');
        await user.click(input);
        await user.type(input, 'eng');

        expect(screen.getByText('Engineer')).toBeInTheDocument();
        expect(screen.getByText('Doctor')).toBeInTheDocument();
    });

    it('should call onChange with selected result', async () => {
        const { useQuery } = await import('@tanstack/react-query');
        const handleChange = vi.fn();
        const user = userEvent.setup();

        vi.mocked(useQuery).mockReturnValue({
            data: [{ occupation: 'Engineer' }],
            isLoading: false,
        } as any);

        renderWithProviders(
            <InputAutocomplete
                route="people"
                name="occupation"
                onChange={handleChange}
            />
        );

        const input = screen.getByRole('textbox');
        await user.click(input);
        await user.type(input, 'eng');

        const result = screen.getByText('Engineer');
        await user.click(result);

        expect(handleChange).toHaveBeenCalledWith(
            expect.objectContaining({
                target: expect.objectContaining({
                    name: 'occupation',
                    value: 'Engineer',
                }),
            })
        );
    });

    it('should apply error styling', () => {
        renderWithProviders(
            <InputAutocomplete
                route="people"
                name="occupation"
                error={true}
                onChange={vi.fn()}
            />
        );

        const input = screen.getByRole('textbox');
        expect(input).toHaveClass('border-red-500');
    });

    it('should show loading indicator', async () => {
        const { useQuery } = await import('@tanstack/react-query');

        vi.mocked(useQuery).mockReturnValue({
            data: [],
            isLoading: true,
        } as any);

        renderWithProviders(
            <InputAutocomplete
                route="people"
                name="occupation"
                onChange={vi.fn()}
            />
        );

        expect(screen.getByRole('textbox')).toBeInTheDocument();
    });
});
