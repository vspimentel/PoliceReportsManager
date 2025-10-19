import { GraphFilters } from '@/types/modules/statistics/graphs';
import { v4 as getId } from 'uuid';

export function getGraphsFilters(): GraphFilters {
    return {
        id: getId(),
        distribution: 'yearly',
        type: 'all',
        reports: {
            type: 'line',
        },
        natures: {},
    };
}
