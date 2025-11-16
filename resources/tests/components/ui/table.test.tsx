import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import Table from '@/components/ui/table';

describe('Table Component', () => {
    it('renders basic table', () => {
        render(
            <Table>
                <Table.Header>
                    <Table.HeaderCell>Name</Table.HeaderCell>
                    <Table.HeaderCell>Email</Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.BodyCell>John</Table.BodyCell>
                        <Table.BodyCell>john@example.com</Table.BodyCell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );

        expect(screen.getByText('Name')).toBeInTheDocument();
        expect(screen.getByText('Email')).toBeInTheDocument();
        expect(screen.getByText('John')).toBeInTheDocument();
        expect(screen.getByText('john@example.com')).toBeInTheDocument();
    });

    it('renders multiple rows', () => {
        render(
            <Table>
                <Table.Header>
                    <Table.HeaderCell>Name</Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.BodyCell>User 1</Table.BodyCell>
                    </Table.Row>
                    <Table.Row>
                        <Table.BodyCell>User 2</Table.BodyCell>
                    </Table.Row>
                    <Table.Row>
                        <Table.BodyCell>User 3</Table.BodyCell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );

        expect(screen.getByText('User 1')).toBeInTheDocument();
        expect(screen.getByText('User 2')).toBeInTheDocument();
        expect(screen.getByText('User 3')).toBeInTheDocument();
    });

    it('supports sortable columns with ascending sort', async () => {
        const user = userEvent.setup();
        const setFilters = vi.fn();
        const filters = { sortBy: '', order: 'asc', page: 1 };

        render(
            <Table>
                <Table.Header filters={filters} setFilters={setFilters}>
                    <Table.HeaderCell sortable columnName="name">
                        Name
                    </Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.BodyCell>John</Table.BodyCell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );

        const headerCell = screen.getByText('Name').parentElement;
        const icons = headerCell?.querySelectorAll('svg');

        expect(icons).toHaveLength(2);

        if (icons && icons[0]) {
            await user.click(icons[0]);
            expect(setFilters).toHaveBeenCalledWith({
                sortBy: 'name',
                order: 'asc',
                page: 1
            });
        }
    });

    it('supports sortable columns with descending sort', async () => {
        const user = userEvent.setup();
        const setFilters = vi.fn();
        const filters = { sortBy: '', order: 'asc', page: 1 };

        render(
            <Table>
                <Table.Header filters={filters} setFilters={setFilters}>
                    <Table.HeaderCell sortable columnName="name">
                        Name
                    </Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.BodyCell>John</Table.BodyCell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );

        const headerCell = screen.getByText('Name').parentElement;
        const icons = headerCell?.querySelectorAll('svg');

        if (icons && icons[1]) {
            await user.click(icons[1]);
            expect(setFilters).toHaveBeenCalledWith({
                sortBy: 'name',
                order: 'desc',
                page: 1
            });
        }
    });

    it('resets page to 1 when sorting', async () => {
        const user = userEvent.setup();
        const setFilters = vi.fn();
        const filters = { sortBy: '', order: 'asc', page: 5 };

        render(
            <Table>
                <Table.Header filters={filters} setFilters={setFilters}>
                    <Table.HeaderCell sortable columnName="name">
                        Name
                    </Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.BodyCell>John</Table.BodyCell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );

        const headerCell = screen.getByText('Name').parentElement;
        const icons = headerCell?.querySelectorAll('svg');

        if (icons && icons[0]) {
            await user.click(icons[0]);
            expect(setFilters).toHaveBeenCalledWith(
                expect.objectContaining({
                    page: 1
                })
            );
        }
    });

    it('applies custom className to cells', () => {
        render(
            <Table>
                <Table.Header>
                    <Table.HeaderCell className="custom-header">
                        Header
                    </Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row className="custom-row">
                        <Table.BodyCell className="custom-cell">
                            Cell
                        </Table.BodyCell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );

        const headerCell = screen.getByText('Header').closest('th');
        const bodyCell = screen.getByText('Cell');
        const row = bodyCell.parentElement;

        expect(headerCell).toHaveClass('custom-header');
        expect(bodyCell).toHaveClass('custom-cell');
        expect(row).toHaveClass('custom-row');
    });

    it('shows visual indicator for active sort', () => {
        const filters = { sortBy: 'name', order: 'asc', page: 1 };

        render(
            <Table>
                <Table.Header filters={filters} setFilters={vi.fn()}>
                    <Table.HeaderCell sortable columnName="name">
                        Name
                    </Table.HeaderCell>
                    <Table.HeaderCell sortable columnName="email">
                        Email
                    </Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.BodyCell>Test</Table.BodyCell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );

        const nameHeader = screen.getByText('Name').parentElement;
        const ascIcon = nameHeader?.querySelector('svg:first-of-type');

        expect(ascIcon).toHaveClass('text-black');
    });
});
