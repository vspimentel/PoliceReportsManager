import { GraphFilters } from '@/types/modules/statistics/graphs';
import { v4 as getId } from 'uuid';

export function getGraphsFilters(): GraphFilters {
    return {
        id: getId(),
        distribution: 'yearly',
        unit: 'all',
        reports: {
            type: 'line',
            nature: '',
            year: '',
            month: '',
            since: '',
            until: '',
        },
        natures: {
            year: '',
            month: '',
            weekday: '',
            sinceDay: '',
            untilDay: '',
            sinceTime: '',
            untilTime: '',
        },
    };
}
