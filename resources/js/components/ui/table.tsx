import { cn } from "@/lib/utils/common";
import { Icon } from "./icon";
import { ChevronDown, ChevronUp } from "lucide-react";
import { createContext, useContext } from "react";
import { AnyFilters } from "@/types/components/filters";

const Table = ({ children }: { children: React.ReactNode }) => {
    return <table className={cn('w-full table-fixed border-separate border-spacing-y-1.5')}>{children}</table>;
};

const HeaderContext = createContext<{ filters: any; setFilters: any } | null>(null);


const TableHeader = ({ children, filters, setFilters }: { children: React.ReactNode; filters?: AnyFilters; setFilters?: any }) => {
    return (
        <HeaderContext.Provider value={filters && setFilters ? { filters, setFilters } : null}>
            <thead>
                <tr>{children}</tr>
            </thead>
        </HeaderContext.Provider>
    );
};


const TableBody = ({ children }: { children: React.ReactNode }) => {
    return <tbody>{children}</tbody>
};

const HeaderCell = ({ children, className, sortable = false, columnName = null }: { children: string; className?: string; sortable?: boolean; columnName?: string | null; }) => {
    const { filters, setFilters } = useContext(HeaderContext) || {};
    return (
        <th className={cn('bg-primary-500 font-inria border-primary-700 border-r px-2 py-2 text-left text-sm font-bold last:border-0', className)}>
            <div className="flex w-full justify-between items-center">
                <div>{children}</div>
                {sortable && <div className="flex flex-col">
                    <Icon
                        iconNode={ChevronUp}
                        className={cn("w-3 h-3 cursor-pointer text-gray-500 hover:text-black", { 'text-black': filters.sortBy === columnName && filters.order === 'asc' })}
                        onClick={() => setFilters({ ...filters, sortBy: columnName, order: 'asc', page: 1 })}
                    />
                    <Icon
                        iconNode={ChevronDown}
                        className={cn("w-3 h-3 cursor-pointer text-gray-500 hover:text-black", { 'text-black': filters.sortBy === columnName && filters.order === 'desc' })}
                        onClick={() => setFilters({ ...filters, sortBy: columnName, order: 'desc', page: 1 })}
                    />
                </div>}
            </div>
        </th>
    );
};

const BodyCell = ({ children, className, ...props }: { children: React.ReactNode; className?: string } & React.TdHTMLAttributes<HTMLTableCellElement>) => {
    return (
        <td
            className={cn(
                'overflow-hidden border-r border-gray-400 bg-gray-200 px-2 py-1.5 text-sm truncate last:border-0',
                className,
            )}
            {...props}
        >
            {children}
        </td>
    );
};

const TableRow = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    return (
        <tr className={className}>
            {children}
        </tr>
    );
}

Table.Header = TableHeader;
Table.Body = TableBody;
Table.HeaderCell = HeaderCell;
Table.BodyCell = BodyCell;
Table.Row = TableRow;

export default Table;
