export type ReportsGraphFilters = {
    type?: 'line' | 'bar';
    year?: number;
    month?: number;
    since?: string;
    until?: string;
};

export type NaturesGraphFilters = {
    year?: number;
    month?: number;
    weekday?: string;
    sinceDay?: string;
    untilDay?: string;
    sinceTime?: string;
    untilTime?: string;
};

export type GraphFilters = {
    id?: string;
    distribution?: 'yearly' | 'monthly' | 'weekly' | 'daily' | 'hourly';
    type?: string;
    reports?: ReportsGraphFilters;
    natures?: NaturesGraphFilters;
};

export type FilterRanges = {
    reports: {
        years?: number[];
        months?: number[];
    };
    natures: {
        years?: number[];
        months?: number[];
    };
};

export type GraphsData = {
    reports: ReportsGraphData[];
    natures: NaturesGraphData[];
};

export type ReportsGraphData = {
    type: string;
    label: string;
    data: number;
};

export type NaturesGraphFilters = {
    label: string;
    data: number;
};

export type NaturesGraphData = {
    label: string;
    data: number;
};
