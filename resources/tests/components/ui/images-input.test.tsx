import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import ImagesInput from '@/components/ui/images-input';
import { createMockFile } from '../../test-utils';
import * as useReportContext from '@/lib/hooks/use-report-context';

vi.mock('@/lib/hooks/use-report-context');
vi.mock('react-slick', () => ({
    default: vi.fn(({ children }) => <div data-testid="slider">{children}</div>),
}));

describe('ImagesInput', () => {
    const report = {
        id: 1,
        date: '',
        address: '',
        location: { lat: 0, lng: 0 },
        complement: {},
        images: [],
    };

    const setReport = vi.fn();

    beforeEach(() => {
        vi.spyOn(useReportContext, 'useReportContext').mockReturnValue({
            report: report as any,
            setReport: setReport,
            action: vi.fn(),
            processing: false,
        });
    });

    it('should render dropzone area', () => {
        render(<ImagesInput />);

        expect(screen.getByText('Agregar imágenes')).toBeInTheDocument();
        expect(screen.getByText('o arrastre aquí')).toBeInTheDocument();
    });

    it('should display existing images', () => {
        const reportWithImages = {
            ...report,
            images: [
                { type: 'existing' as const, filename: 'test1.jpg' },
                { type: 'existing' as const, filename: 'test2.jpg' },
            ],
        };

        vi.spyOn(useReportContext, 'useReportContext').mockReturnValue({
            report: reportWithImages as any,
            setReport: setReport,
            action: vi.fn(),
            processing: false,
        });

        const { container } = render(<ImagesInput />);

        const images = container.querySelectorAll('img');
        expect(images.length).toBeGreaterThanOrEqual(2);
    });

    it('should display new images with object URL', () => {
        const file = createMockFile();
        const reportWithNewImages = {
            ...report,
            images: [{ type: 'new' as const, file }],
        };

        vi.spyOn(useReportContext, 'useReportContext').mockReturnValue({
            report: reportWithNewImages as any,
            setReport: setReport,
            action: vi.fn(),
            processing: false,
        });

        global.URL.createObjectURL = vi.fn(() => 'blob:test-url');

        const { container } = render(<ImagesInput />);

        const images = container.querySelectorAll('img');
        expect(images.length).toBeGreaterThanOrEqual(1);
    });
});
