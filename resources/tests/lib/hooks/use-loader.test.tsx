import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as usePageContext from '@/lib/hooks/use-page-context';
import useLoader from '@/lib/hooks/use-loader';

vi.mock('../../../resources/js/lib/hooks/use-page-context');

describe('useLoader', () => {
    it('should return showLoader and hideLoader functions', () => {
        const setShowLoader = vi.fn();
        const setLoaderText = vi.fn();

        vi.spyOn(usePageContext, 'usePageContext').mockReturnValue({
            setShowLoader,
            setLoaderText,
        } as any);

        const { result } = renderHook(() => useLoader('Loading...'));

        expect(typeof result.current.showLoader).toBe('function');
        expect(typeof result.current.hideLoader).toBe('function');
    });

    it('should call setShowLoader and setLoaderText when showLoader is called', () => {
        const setShowLoader = vi.fn();
        const setLoaderText = vi.fn();

        vi.spyOn(usePageContext, 'usePageContext').mockReturnValue({
            setShowLoader,
            setLoaderText,
        } as any);

        const { result } = renderHook(() => useLoader('Custom loading text'));
        result.current.showLoader();

        expect(setLoaderText).toHaveBeenCalledWith('Custom loading text');
        expect(setShowLoader).toHaveBeenCalledWith(true);
    });

    it('should call setShowLoader with false when hideLoader is called', () => {
        const setShowLoader = vi.fn();
        const setLoaderText = vi.fn();

        vi.spyOn(usePageContext, 'usePageContext').mockReturnValue({
            setShowLoader,
            setLoaderText,
        } as any);

        const { result } = renderHook(() => useLoader());
        result.current.hideLoader();

        expect(setShowLoader).toHaveBeenCalledWith(false);
    });

    it('should use default text when no text is provided', () => {
        const setShowLoader = vi.fn();
        const setLoaderText = vi.fn();

        vi.spyOn(usePageContext, 'usePageContext').mockReturnValue({
            setShowLoader,
            setLoaderText,
        } as any);

        const { result } = renderHook(() => useLoader());
        result.current.showLoader();

        expect(setLoaderText).toHaveBeenCalledWith('Cargando...');
    });
});
