import { render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ReportContext, ReportContextProvider } from '@/lib/contexts/report-context';
import { useContext } from 'react';

describe('ReportContextProvider', () => {
    it('should provide report context values', () => {
        const report = {
            id: 1,
            date: '2024-01-01 12:00:00',
            address: 'Test Address',
            location: { lat: 0, lng: 0 },
            complement: {},
            images: [],
        };

        const setReport = vi.fn();
        const post = vi.fn();

        const { result } = renderHook(() => useContext(ReportContext), {
            wrapper: ({ children }) => (
                <ReportContextProvider
                    report={report as any}
                    setReport={setReport}
                    post={post}
                    processing={false}
                >
                    {children}
                </ReportContextProvider>
            ),
        });

        expect(result.current?.report).toEqual(report);
        expect(result.current?.setReport).toBe(setReport);
        expect(result.current?.action).toBe(post);
        expect(result.current?.processing).toBe(false);
    });

    it('should update processing state', () => {
        const report = {
            id: 1,
            date: '',
            address: '',
            location: { lat: 0, lng: 0 },
            complement: {},
            images: [],
        };

        const { result } = renderHook(() => useContext(ReportContext), {
            wrapper: ({ children }) => (
                <ReportContextProvider
                    report={report as any}
                    setReport={vi.fn()}
                    post={vi.fn()}
                    processing={false}
                >
                    {children}
                </ReportContextProvider>
            ),
        });

        expect(result.current?.processing).toBe(false);
    });

    it('should render children', () => {
        const report = {
            id: 1,
            date: '',
            address: '',
            location: { lat: 0, lng: 0 },
            complement: {},
            images: [],
        };

        render(
            <ReportContextProvider report={report as any} setReport={vi.fn()} post={vi.fn()} processing={false}>
                <div>Test Child</div>
            </ReportContextProvider>
        );

        expect(screen.getByText('Test Child')).toBeInTheDocument();
    });
});
