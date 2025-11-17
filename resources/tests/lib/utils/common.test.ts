import {
    calculateAge,
    cn,
    convertToParams,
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
    showToast,
    sumArrayWhere,
} from '@/lib/utils/common';
import { toast } from 'react-toastify';
import { describe, expect, it, vi } from 'vitest';
import { createMockFile } from '../../test-utils';

vi.mock('react-toastify', () => ({
    toast: {
        error: vi.fn(),
        success: vi.fn(),
    },
}));

describe('common utilities', () => {
    describe('cn', () => {
        it('should merge class names correctly', () => {
            expect(cn('class1', 'class2')).toBe('class1 class2');
        });

        it('should handle conditional classes', () => {
            const condition = false;
            expect(cn('class1', condition && 'class2', 'class3')).toBe('class1 class3');
        });

        it('should merge Tailwind classes correctly', () => {
            expect(cn('p-4', 'p-2')).toBe('p-2');
        });
    });

    describe('formatDate', () => {
        it('should format date correctly', () => {
            const result = formatDate('2025-01-15T14:30:00');
            expect(result).toBe('15/01/2025');
        });
    });

    describe('formatDateTime', () => {
        it('should format date and time correctly', () => {
            const result = formatDateTime('2025-01-15T14:30:00');
            expect(result).toContain('15');
            expect(result).toContain('01');
            expect(result).toContain('2025');
        });
    });

    describe('formatDateLiteral', () => {
        it('should format date in literal form', () => {
            const result = formatDateLiteral('2025-01-15T14:30:00');
            expect(result).toContain('15');
            expect(result).toContain('2025');
        });
    });

    describe('formatDateTimeLiteral', () => {
        it('should format date and time in literal form', () => {
            const result = formatDateTimeLiteral('2025-01-15T14:30:00');
            expect(result).toContain('15');
            expect(result).toContain('2025');
        });
    });

    describe('formatDateTimeIO', () => {
        it('should format date for IO operations', () => {
            const date = new Date('2025-01-15T14:30:00');
            const result = formatDateTimeIO(date);
            expect(result).toContain('2025-01-15');
            expect(result).toContain('14:30');
        });
    });

    describe('formatDateIO', () => {
        it('should format date for IO operations', () => {
            const date = new Date('2025-01-15T14:30:00');
            const result = formatDateIO(date);
            expect(result).toBe('2025-01-15');
        });
    });

    describe('formatTimeIO', () => {
        it('should format time for IO operations', () => {
            const date = new Date('2025-01-15T14:30:00');
            const result = formatTimeIO(date);
            expect(result).toMatch(/14:30/);
        });
    });

    describe('calculateAge', () => {
        it('should calculate age correctly', () => {
            const age = calculateAge('2000-01-15', '2025-01-15');
            expect(age).toBe(25);
        });

        it('should handle birthday not yet passed this year', () => {
            const age = calculateAge('2000-06-15', '2025-01-15');
            expect(age).toBe(24);
        });

        it('should use current date when toDate is not provided', () => {
            const age = calculateAge('2000-01-15');
            expect(age).toBeGreaterThanOrEqual(24);
        });
    });

    describe('roundTimestamp', () => {
        it('should round timestamp to nearest minute', () => {
            const dateString = '2025-01-15T14:30:55';
            const result = roundTimestamp(dateString);
            const date = new Date(result);
            expect(date.getSeconds()).toBe(0);
        });

        it('should not round up if seconds < 55', () => {
            const dateString = '2025-01-15T14:30:30';
            const result = roundTimestamp(dateString);
            const date = new Date(result);
            expect(date.getMinutes()).toBe(30);
        });
    });

    describe('extractValueFromEvent', () => {
        it('should extract value from text input', () => {
            const event = {
                target: { type: 'text', value: 'test value' },
            } as any;
            expect(extractValueFromEvent(event)).toBe('test value');
        });

        it('should extract checked from checkbox', () => {
            const event = {
                target: { type: 'checkbox', checked: true },
            } as any;
            expect(extractValueFromEvent(event)).toBe(true);
        });

        it('should extract file from file input', () => {
            const mockFile = createMockFile();
            const event = {
                target: { type: 'file', files: [mockFile] },
            } as any;
            expect(extractValueFromEvent(event)).toBe(mockFile);
        });

        it('should return null when no file is selected', () => {
            const event = {
                target: { type: 'file', files: null },
            } as any;
            expect(extractValueFromEvent(event)).toBeNull();
        });
    });

    describe('convertToParams', () => {
        it('should convert flat object to URLSearchParams', () => {
            const params = new URLSearchParams();
            const obj = { name: 'John', age: 30 };
            convertToParams(params, obj, 'user');

            expect(params.get('user[name]')).toBe('John');
            expect(params.get('user[age]')).toBe('30');
        });

        it('should handle nested objects', () => {
            const params = new URLSearchParams();
            const obj = { address: { city: 'La Paz', country: 'Bolivia' } };
            convertToParams(params, obj, 'user');

            expect(params.get('user[address][city]')).toBe('La Paz');
            expect(params.get('user[address][country]')).toBe('Bolivia');
        });

        it('should skip null and undefined values', () => {
            const params = new URLSearchParams();
            const obj = { name: 'John', age: null, city: undefined, country: '' };
            convertToParams(params, obj, 'user');

            expect(params.get('user[name]')).toBe('John');
            expect(params.get('user[age]')).toBeNull();
            expect(params.get('user[city]')).toBeNull();
            expect(params.get('user[country]')).toBeNull();
        });
    });

    describe('getDaysInMonth', () => {
        it('should return correct days for regular months', () => {
            expect(getDaysInMonth(2025, 1)).toBe(31); // January
            expect(getDaysInMonth(2025, 4)).toBe(30); // April
        });

        it('should handle February in leap year', () => {
            expect(getDaysInMonth(2024, 2)).toBe(29);
        });

        it('should handle February in non-leap year', () => {
            expect(getDaysInMonth(2025, 2)).toBe(28);
        });

        it('should return 30 when year or month is not provided', () => {
            expect(getDaysInMonth()).toBe(30);
            expect(getDaysInMonth(2025)).toBe(30);
        });

        it('should handle string inputs', () => {
            expect(getDaysInMonth('2025', '1')).toBe(31);
        });
    });

    describe('countArrayWhere', () => {
        it('should count items matching condition', () => {
            const array = [
                { name: 'John', active: true },
                { name: 'Jane', active: false },
                { name: 'Bob', active: true },
            ];
            const count = countArrayWhere(array, (item) => item.active);
            expect(count).toBe(2);
        });

        it('should return 0 for empty array', () => {
            const count = countArrayWhere([], () => true);
            expect(count).toBe(0);
        });
    });

    describe('sumArrayWhere', () => {
        it('should sum values matching condition', () => {
            const array = [
                { category: 'A', amount: '100' },
                { category: 'B', amount: '50' },
                { category: 'A', amount: '200' },
            ];
            const sum = sumArrayWhere(array, (item) => item.category === 'A', 'amount');
            expect(sum).toBe(300);
        });

        it('should return 0 for empty array', () => {
            const sum = sumArrayWhere([], () => true, 'amount');
            expect(sum).toBe(0);
        });

        it('should handle invalid numbers as 0', () => {
            const array = [{ amount: 'invalid' }, { amount: '100' }];
            const sum = sumArrayWhere(array, () => true, 'amount');
            expect(sum).toBe(100);
        });
    });

    describe('showToast', () => {
        it('should show error toast', () => {
            showToast('Error message', 'error');
            expect(toast.error).toHaveBeenCalledWith('Error message', expect.any(Object));
        });

        it('should show success toast', () => {
            showToast('Success message', 'success');
            expect(toast.success).toHaveBeenCalledWith('Success message', expect.any(Object));
        });

        it('should accept custom options', () => {
            const customOptions = { autoClose: 3000 };
            showToast('Message', 'success', customOptions);
            expect(toast.success).toHaveBeenCalledWith('Message', customOptions);
        });
    });
});
