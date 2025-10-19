import { ReportsCountFilters } from './counts';
import { GraphFilters } from './graphs';
import { HeatmapFilters } from './heatmap';

export type StatisticsFilters = {
    counts?: ReportsCountFilters;
    heatmap?: HeatmapFilters;
    graph?: GraphFilters;
    graphs?: GraphFilters[];
};
