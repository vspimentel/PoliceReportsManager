import { render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StatisticsContext, StatisticsContextProvider } from '@/lib/contexts/statistics-context';
import { useContext } from 'react';

vi.mock('@inertiajs/react', () => ({
    useForm: vi.fn((initialData) => ({
        data: initialData,
        setData: vi.fn((updater) => {
            if (typeof updater === 'function') {
                return updater(initialData);
            }
            return updater;
        }),
        get: vi.fn(),
        processing: false,
    })),
}));

describe('StatisticsContextProvider', () => {
    it('should provide statistics context with default values', () => {
        const filters = {
            counts: {
                since: '2024-01-01',
                until: '2024-12-31',
            },
            heatmap: {
                types: [],
                natures: [],
                sinceDate: '',
                untilDate: '',
                sinceTime: '',
                untilTime: '',
            },
            graph: {
                id: 'test-id',
                distribution: 'yearly' as const,
                unit: 'all',
                reports: {
                    type: 'line' as const,
                    nature: '',
                    year: '',
                    month: '',
                    since: '',
                    until: '',
                },
                natures: {
                    year: '',
                    month: '',
                    weekday: '',
                    sinceDay: '',
                    untilDay: '',
                    sinceTime: '',
                    untilTime: '',
                },
            },
            graphs: [],
        };

        const { result } = renderHook(() => useContext(StatisticsContext), {
            wrapper: ({ children }) => (
                <StatisticsContextProvider filters={filters}>{children}</StatisticsContextProvider>
            ),
        });

        expect(result.current?.filters).toMatchObject(filters);
        expect(result.current?.setFilters).toBeDefined();
        expect(result.current?.action).toBeDefined();
        expect(result.current?.processing).toBe(false);
    });

    it('should fill in missing filter values with defaults', () => {
        const filters = {
            counts: {
                since: '',
                until: '',
            },
            heatmap: {
                types: [],
                natures: [],
                sinceDate: '',
                untilDate: '',
                sinceTime: '',
                untilTime: '',
            },
            graph: {
                id: '',
                distribution: '' as any,
                unit: '',
                reports: {
                    type: '' as any,
                    nature: '',
                    year: '',
                    month: '',
                    since: '',
                    until: '',
                },
                natures: {
                    year: '',
                    month: '',
                    weekday: '',
                    sinceDay: '',
                    untilDay: '',
                    sinceTime: '',
                    untilTime: '',
                },
            },
            graphs: [],
        };

        const { result } = renderHook(() => useContext(StatisticsContext), {
            wrapper: ({ children }) => (
                <StatisticsContextProvider filters={filters}>{children}</StatisticsContextProvider>
            ),
        });

        expect(result.current?.filters.graph.distribution).toBe('yearly');
        expect(result.current?.filters.graph.unit).toBe('all');
        expect(result.current?.filters.graph.reports.type).toBe('line');
    });

    it('should render children', () => {
        const filters = {
            counts: { since: '', until: '' },
            heatmap: { types: [], natures: [], sinceDate: '', untilDate: '', sinceTime: '', untilTime: '' },
            graph: {
                id: 'test',
                distribution: 'yearly' as const,
                unit: 'all',
                reports: { type: 'line' as const, nature: '', year: '', month: '', since: '', until: '' },
                natures: { year: '', month: '', weekday: '', sinceDay: '', untilDay: '', sinceTime: '', untilTime: '' },
            },
            graphs: [],
        };

        render(
            <StatisticsContextProvider filters={filters}>
                <div>Test Child</div>
            </StatisticsContextProvider>
        );

        expect(screen.getByText('Test Child')).toBeInTheDocument();
    });
});
