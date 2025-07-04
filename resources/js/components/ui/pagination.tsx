import { Link } from '@inertiajs/react';

export type PageLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export interface PaginationData {
    current_page: number;
    from: number;
    to: number;
    total: number;
    links: PageLink[];
}

export default function Pagination({ data }: { data: PaginationData }) {
    return (
        <div className="flex items-center justify-between">
            <div>
                <span className="text-sm text-gray-700">
                    Mostrando de {data.from} a {data.to} de {data.total} resultados
                </span>
            </div>
            <div className="flex items-center gap-1">
                {data.links.map((link, index) => (
                    <Link
                        key={index}
                        href={link.url || ''}
                        className={`${link.active ? 'bg-primary-500 text-white' : 'text-gray-700'} ${link.url ? 'hover:bg-primary-500 hover:text-white' : 'pointer-events-none opacity-50'} inline-flex items-center select-none transition-all duration-300 rounded-md border border-gray-400 p-1 text-sm font-medium`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                        preserveScroll={true}
                    />
                ))}
            </div>
        </div>
    );
}
