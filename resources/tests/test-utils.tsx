import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, RenderOptions } from '@testing-library/react';
import { ReactElement, ReactNode } from 'react';

export function renderWithProviders(ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    });

    function Wrapper({ children }: { children: ReactNode }) {
        return (
            <QueryClientProvider client={queryClient}>
                {children}
            </QueryClientProvider>
        );
    }

    return render(ui, { wrapper: Wrapper, ...options });
}

export function mockInertiaProps(props: Record<string, any> = {}) {
    return {
        auth: { user: null },
        csrf: 'test-csrf-token',
        timestamp: Date.now(),
        maps_api_key: 'test-maps-key',
        ziggy: {
            url: 'http://localhost',
            port: null,
            defaults: {},
            routes: {},
        },
        ...props,
    };
}

export function createMockUser(overrides: Record<string, any> = {}) {
    return {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        roles: [],
        permissions: [],
        active_temporary_permissions: [],
        logs: [],
        ...overrides,
    };
}

export function createMockFile(name: string = 'test.txt', content: string = 'test content', type: string = 'text/plain') {
    return new File([content], name, { type });
}

export async function waitForAsync() {
    return new Promise((resolve) => setTimeout(resolve, 0));
}

export * from '@testing-library/react';
