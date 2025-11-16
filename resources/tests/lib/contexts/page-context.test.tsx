import { render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { PageContext, PageContextProvider } from '@/lib/contexts/page-context';
import { act, useContext } from 'react';
import { getCurrentCurrencyRates } from '@/lib/utils/common';

vi.mock('@/lib/utils/common', async () => {
    const actual = await vi.importActual('@/lib/utils/common');
    return {
        ...actual,
        getCurrentCurrencyRates: vi.fn(),
    };
});

describe('PageContextProvider', () => {
    const createWrapper = () => {
        const queryClient = new QueryClient({
            defaultOptions: {
                queries: {
                    retry: false,
                },
            },
        });

        return ({ children }: { children: React.ReactNode }) => (
            <QueryClientProvider client={queryClient}>
                <PageContextProvider>{children}</PageContextProvider>
            </QueryClientProvider>
        );
    };

    it('should provide initial context values', () => {
        const { result } = renderHook(() => useContext(PageContext), {
            wrapper: createWrapper(),
        });

        expect(result.current?.scrollbarHidden).toBe(false);
        expect(result.current?.showLoader).toBe(false);
        expect(result.current?.loaderText).toBe('Cargando...');
    });

    it('should update scrollbarHidden state', () => {
        const { result } = renderHook(() => useContext(PageContext), {
            wrapper: createWrapper(),
        });

        expect(result.current?.scrollbarHidden).toBe(false);
        act(() => { result.current?.setScrollbarHidden(true); })
        expect(result.current?.scrollbarHidden).toBe(true);
    });

    it('should update showLoader state', () => {
        const { result } = renderHook(() => useContext(PageContext), {
            wrapper: createWrapper(),
        });

        expect(result.current?.showLoader).toBe(false);
        act(() => { result.current?.setShowLoader(true); });
        expect(result.current?.showLoader).toBe(true);
    });

    it('should update loaderText state', () => {
        const { result } = renderHook(() => useContext(PageContext), {
            wrapper: createWrapper(),
        });

        expect(result.current?.loaderText).toBe('Cargando...');
        act(() => { result.current?.setLoaderText('Guardando...'); });
        expect(result.current?.loaderText).toBe('Guardando...');
    });

    it('should fetch and provide currency rates', async () => {
        const mockRates = {
            bob: {
                usd: 0.145,
                eur: 0.135,
            },
        };

        vi.mocked(getCurrentCurrencyRates).mockReturnValue(mockRates as any);

        const { result } = renderHook(() => useContext(PageContext), {
            wrapper: createWrapper(),
        });

        await waitFor(() => { expect(result.current?.currencyRates).toEqual(mockRates); });
    });

    it('should render children', () => {
        const queryClient = new QueryClient();

        render(
            <QueryClientProvider client={queryClient}>
                <PageContextProvider>
                    <div>Test Child</div>
                </PageContextProvider>
            </QueryClientProvider>
        );

        expect(screen.getByText('Test Child')).toBeInTheDocument();
    });
});
