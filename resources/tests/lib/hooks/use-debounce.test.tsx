import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import useDebounce from '@/lib/hooks/use-debounce';

describe('useDebounce', () => {
    it('should return initial value immediately', () => {
        const { result } = renderHook(() => useDebounce('test', 500));
        expect(result.current).toBe('test');
    });

    it('should debounce value changes', async () => {
        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: 'initial', delay: 500 },
        });

        expect(result.current).toBe('initial');

        rerender({ value: 'updated', delay: 500 });
        expect(result.current).toBe('initial');

        await waitFor(() => expect(result.current).toBe('updated'), { timeout: 600 });
    });

    it('should cancel previous timeout on rapid changes', async () => {
        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: 'first', delay: 300 },
        });

        rerender({ value: 'second', delay: 300 });
        rerender({ value: 'third', delay: 300 });

        await waitFor(() => expect(result.current).toBe('third'), { timeout: 400 });
    });

    it('should handle different delay values', async () => {
        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: 'test', delay: 100 },
        });

        rerender({ value: 'fast', delay: 100 });
        await waitFor(() => expect(result.current).toBe('fast'), { timeout: 200 });
    });
});
