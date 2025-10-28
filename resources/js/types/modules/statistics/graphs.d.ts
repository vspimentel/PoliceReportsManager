export type ReportsGraphFilters = {
    type?: 'line' | 'bar';
    nature?: string;
    year?: number | string;
    month?: number | string;
    since?: string;
    until?: string;
};

export type NaturesGraphFilters = {
    year?: number | string;
    month?: number | string;
    weekday?: string;
    sinceDay?: string;
    untilDay?: string;
    sinceTime?: string;
    untilTime?: string;
};

export type GraphFilters = {
    id?: string;
    distribution?: 'yearly' | 'monthly' | 'weekly' | 'daily' | 'hourly';
    unit?: string;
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

export type ReportsGraphData = {
    unit: string;
    label: string;
    data: number;
};

export type NaturesGraphData = {
    unit: string;
    label: string;
    data: number;
};

export type GraphsData = {
    reports: ReportsGraphData[];
    natures: NaturesGraphData[];
};
