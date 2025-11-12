export type ReportsGraphFilters = {
    type: 'line' | 'bar';
    nature: string | null;
    year: number | string;
    month: number | string;
    since: string;
    until: string;
};

export type NaturesGraphFilters = {
    year: number | string;
    month: number | string;
    weekday: string;
    sinceDay: string;
    untilDay: string;
    sinceTime: string;
    untilTime: string;
};

export type GraphFilters = {
    id: string;
    distribution: 'yearly' | 'monthly' | 'weekly' | 'daily' | 'hourly';
    unit: string;
    reports: ReportsGraphFilters;
    natures: NaturesGraphFilters;
};

type Ranges = {
    years: number[];
    months: number[];
};

export type FilterRanges = {
    reports: Ranges | null;
    natures: Ranges | null;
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
