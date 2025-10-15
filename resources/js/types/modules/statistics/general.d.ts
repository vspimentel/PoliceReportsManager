import { ReportsCountFilters } from './counts';
import { HeatmapFilters } from './heatmap';

export type StatisticsFilters = {
    counts?: ReportsCountFilters;
    heatmap?: HeatmapFilters;
};
