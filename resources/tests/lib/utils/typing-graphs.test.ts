import { getGraphsFilters } from '@/lib/utils/typing-graphs';
import { describe, expect, it } from 'vitest';

describe('typing-graphs utils', () => {
    describe('getGraphsFilters', () => {
        it('should create default graph filters', () => {
            const result = getGraphsFilters();

            expect(result).toMatchObject({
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
            });
            expect(result.id).toBeDefined();
        });

        it('should generate unique IDs for each filter set', () => {
            const filters1 = getGraphsFilters();
            const filters2 = getGraphsFilters();

            expect(filters1.id).not.toBe(filters2.id);
        });
    });
});
