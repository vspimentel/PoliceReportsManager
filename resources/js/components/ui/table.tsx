import { cn } from "@/lib/utils/common";

const Table = ({ children }: { children: React.ReactNode }) => {
    return <table className={cn('w-full table-fixed border-separate border-spacing-y-1.5')}>{children}</table>;
};

const TableHeader = ({ children }: { children: React.ReactNode }) => {
    return (
        <thead>
            <tr>{children}</tr>
        </thead>
    );
};

const TableBody = ({ children }: { children: React.ReactNode }) => {
    return <tbody>{children}</tbody>;
};

const HeaderCell = ({ children, className }: { children: string; className?: string }) => {
    return (
        <th className={cn('bg-primary-500 font-inria border-primary-700 border-r px-2 py-2 text-left text-sm font-bold last:border-0', className)}>
            {children}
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
