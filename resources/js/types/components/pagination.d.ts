export type PageLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type PaginationData = {
    current_page: number;
    from: number;
    to: number;
    total: number;
    links: PageLink[];
};
