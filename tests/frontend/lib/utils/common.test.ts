import {
    calculateAge,
    cn,
    countArrayWhere,
    extractValueFromEvent,
    formatDate,
    formatDateIO,
    formatDateLiteral,
    formatDateTime,
    formatDateTimeIO,
    formatDateTimeLiteral,
    formatTimeIO,
    getDaysInMonth,
    roundTimestamp,
    sumArrayWhere,
} from '@/lib/utils/common';
import { describe, expect, it } from 'vitest';

describe('Common Utils', () => {
    describe('cn', () => {
        it('merges class names correctly', () => {
            expect(cn('class1', 'class2')).toBe('class1 class2');
        });

        it('handles conditional classes', () => {
            const condition1 = false;
            const condition2 = true;
            expect(cn('base', condition1 && 'hidden', condition2 && 'visible')).toBe('base visible');
        });

        it('handles tailwind merge', () => {
            expect(cn('p-2', 'p-4')).toBe('p-4');
        });
    });

    describe('Date Formatting', () => {
        const testDate = '2024-03-15T14:30:00';

        it('formats date correctly', () => {
            const result = formatDate(testDate);
            expect(result).toContain('15');
            expect(result).toContain('03');
            expect(result).toContain('2024');
        });

        it('formats datetime correctly', () => {
            const result = formatDateTime(testDate);
            expect(result).toContain('15');
            expect(result).toContain('03');
            expect(result).toContain('2024');
            // Hours can vary due to timezone
            expect(result).toMatch(/\d{2}:\d{2}/);
        });

        it('formats date literal correctly', () => {
            const result = formatDateLiteral(testDate);
            expect(result).toContain('2024');
            expect(result).toContain('15');
        });

        it('formats datetime literal correctly', () => {
            const result = formatDateTimeLiteral(testDate);
            expect(result).toContain('2024');
            expect(result).toContain('15');
        });

        it('formats date for IO correctly', () => {
            const date = new Date('2024-03-15T14:30:00');
            const result = formatDateIO(date);
            expect(result).toBe('2024-03-15');
        });

        it('formats datetime for IO correctly', () => {
            const date = new Date('2024-03-15T14:30:45Z'); // Use UTC
            const result = formatDateTimeIO(date);
            expect(result).toContain('2024-03-15');
            expect(result).toMatch(/\d{2}:\d{2}:\d{2}/);
        });

        it('formats time for IO correctly', () => {
            const date = new Date('2024-03-15T14:30:45');
            const result = formatTimeIO(date);
            expect(result).toBe('14:30');
        });
    });

    describe('calculateAge', () => {
        it('calculates age correctly', () => {
            const age = calculateAge('2000-01-01', '2024-01-01');
            expect(age).toBe(24);
        });

        it('calculates age before birthday', () => {
            const age = calculateAge('2000-12-31', '2024-12-30');
            expect(age).toBe(23);
        });

        it('calculates age after birthday', () => {
            const age = calculateAge('2000-01-01', '2024-12-31');
            expect(age).toBe(24);
        });

        it('uses current date when toDate is not provided', () => {
            const age = calculateAge('2000-01-01');
            expect(age).toBeGreaterThanOrEqual(24);
        });
    });

    describe('roundTimestamp', () => {
        it('rounds down when seconds < 55', () => {
            const timestamp = roundTimestamp('2024-03-15T14:30:30');
            const date = new Date(timestamp);
            expect(date.getSeconds()).toBe(0);
            expect(date.getMinutes()).toBe(30);
        });

        it('rounds up when seconds >= 55', () => {
            const timestamp = roundTimestamp('2024-03-15T14:30:55');
            const date = new Date(timestamp);
            expect(date.getSeconds()).toBe(0);
            expect(date.getMinutes()).toBe(31);
        });
    });

    describe('extractValueFromEvent', () => {
        it('extracts value from text input', () => {
            const event = {
                target: { type: 'text', value: 'test value' },
            } as React.ChangeEvent<HTMLInputElement>;

            expect(extractValueFromEvent(event)).toBe('test value');
        });

        it('extracts checked from checkbox', () => {
            const event = {
                target: { type: 'checkbox', checked: true },
            } as React.ChangeEvent<HTMLInputElement>;

            expect(extractValueFromEvent(event)).toBe(true);
        });

        it('extracts file from file input', () => {
            const mockFile = new File(['content'], 'test.txt');
            const event = {
                target: { type: 'file', files: [mockFile] },
            } as unknown as React.ChangeEvent<HTMLInputElement>;

            expect(extractValueFromEvent(event)).toBe(mockFile);
        });

        it('returns null when no file selected', () => {
            const event = {
                target: { type: 'file', files: null },
            } as unknown as React.ChangeEvent<HTMLInputElement>;

            expect(extractValueFromEvent(event)).toBeNull();
        });
    });

    describe('getDaysInMonth', () => {
        it('returns 31 for January', () => {
            expect(getDaysInMonth(2024, 1)).toBe(31);
        });

        it('returns 28 for February in non-leap year', () => {
            expect(getDaysInMonth(2023, 2)).toBe(28);
        });

        it('returns 29 for February in leap year', () => {
            expect(getDaysInMonth(2024, 2)).toBe(29);
        });

        it('returns 30 for April', () => {
            expect(getDaysInMonth(2024, 4)).toBe(30);
        });

        it('returns 30 as default when no parameters', () => {
            expect(getDaysInMonth()).toBe(30);
        });

        it('handles string parameters', () => {
            expect(getDaysInMonth('2024', '1')).toBe(31);
        });
    });

    describe('countArrayWhere', () => {
        const array = [
            { id: 1, active: true },
            { id: 2, active: false },
            { id: 3, active: true },
            { id: 4, active: true },
        ];

        it('counts items matching condition', () => {
            const count = countArrayWhere(array, (item) => item.active);
            expect(count).toBe(3);
        });

        it('returns 0 when no items match', () => {
            const count = countArrayWhere(array, (item) => item.id > 10);
            expect(count).toBe(0);
        });

        it('works with empty array', () => {
            const count = countArrayWhere([], () => true);
            expect(count).toBe(0);
        });
    });

    describe('sumArrayWhere', () => {
        const array = [
            { id: 1, amount: '10.5', active: true },
            { id: 2, amount: '20.0', active: false },
            { id: 3, amount: '15.5', active: true },
            { id: 4, amount: '5.0', active: true },
        ];

        it('sums values matching condition', () => {
            const sum = sumArrayWhere(array, (item) => item.active, 'amount');
            expect(sum).toBe(31);
        });

        it('returns 0 when no items match', () => {
            const sum = sumArrayWhere(array, (item) => item.id > 10, 'amount');
            expect(sum).toBe(0);
        });

        it('handles invalid numbers', () => {
            const invalidArray = [{ value: 'invalid', active: true }];
            const sum = sumArrayWhere(invalidArray, (item) => item.active, 'value');
            expect(sum).toBe(0);
        });

        it('works with empty array', () => {
            const sum = sumArrayWhere([], () => true, 'amount');
            expect(sum).toBe(0);
        });
    });
});
