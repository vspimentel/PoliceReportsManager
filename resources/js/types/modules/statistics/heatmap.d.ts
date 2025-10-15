export type NaturesCount = {
    report_class: string;
    nature: string;
    count: number;
};

export type TypeNatures = {
    count: number;
    natures: { nature: string; count: number }[];
};

export type HeatmapFilters = {
    types?: string[];
    natures?: string[];
    sinceDate?: string;
    untilDate?: string;
    sinceTime?: string;
    untilTime?: string;
};
