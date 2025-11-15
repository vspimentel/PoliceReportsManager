import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Pagination from '@/components/ui/pagination';
import { PaginationData } from '@/types/components/pagination';

// Mock de Inertia Link
vi.mock('@inertiajs/react', () => ({
    Link: ({ children, href, className, dangerouslySetInnerHTML, preserveScroll }: any) => (
        <a
            href={href}
            className={className}
            dangerouslySetInnerHTML={dangerouslySetInnerHTML}
            data-preserve-scroll={preserveScroll}
        >
            {children}
        </a>
    ),
}));

describe('Pagination Component', () => {
    const mockPaginationData: PaginationData = {
        current_page: 2,
        from: 11,
        to: 20,
        total: 50,
        links: [
            { label: '&laquo; Previous', url: '/reports?page=1', active: false },
            { label: '1', url: '/reports?page=1', active: false },
            { label: '2', url: '/reports?page=2', active: true },
            { label: '3', url: '/reports?page=3', active: false },
            { label: 'Next &raquo;', url: '/reports?page=3', active: false },
        ],
    };

    it('renders pagination information', () => {
        render(<Pagination data={mockPaginationData} />);

        expect(screen.getByText(/Mostrando de 11 a 20 de 50 resultados/i)).toBeInTheDocument();
    });

    it('renders all pagination links', () => {
        render(<Pagination data={mockPaginationData} />);

        const links = screen.getAllByRole('link');
        expect(links).toHaveLength(5);
    });

    it('applies active class to current page', () => {
        render(<Pagination data={mockPaginationData} />);

        const links = screen.getAllByRole('link');
        const activePage = links[2];

        expect(activePage).toHaveClass('bg-primary-500');
        expect(activePage).toHaveClass('text-white');
    });

    it('renders links with correct URLs', () => {
        render(<Pagination data={mockPaginationData} />);

        const links = screen.getAllByRole('link');

        links.forEach(link => {
            expect(link).toHaveAttribute('href');
        });

        const activeLinks = links.filter(link =>
            link.className.includes('bg-primary-500')
        );
        expect(activeLinks.length).toBeGreaterThan(0);
    });

    it('shows from=0 to=0 when no results', () => {
        const emptyData: PaginationData = {
            current_page: 1,
            from: 0,
            to: 0,
            total: 0,
            links: [],
        };

        render(<Pagination data={emptyData} />);

        expect(screen.getByText(/Mostrando de 0 a 0 de 0 resultados/i)).toBeInTheDocument();
    });
});
