import { getGraphStatistics, getGraphStatisticsFilters, getPersonByCI, importExcel, searchRecordsField } from '@/lib/utils/api';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMockFile } from '../../test-utils';

vi.mock('axios');
vi.mock('ziggy-js', () => ({
    default: vi.fn((name: string) => `http://localhost/${name}`),
}));

vi.mock('@/lib/utils/constants', () => ({
    API_URL: 'http://localhost/api',
}));

/* eslint-disable */
// @ts-expect-error
global.route = vi.fn((name: string) => `http://localhost/${name}`) as any;
/* eslint-enable */

describe('api utils', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('searchRecordsField', () => {
        it('should make API call with correct parameters', async () => {
            const data = [{ id: 1, name: 'Test' }];
            vi.mocked(axios.get).mockResolvedValue({ data: data });

            const result = await searchRecordsField('test', ['name'], ['name'], 'people', 'all');

            expect(axios.get).toHaveBeenCalledWith('http://localhost/api/people', {
                params: {
                    prompt: 'TEST',
                    fields: ['name'],
                    search: ['name'],
                    unit: 'all',
                },
            });
            expect(result).toEqual(data);
        });

        it('should uppercase the prompt', async () => {
            const data = [] as any;
            vi.mocked(axios.get).mockResolvedValue({ data: data });

            await searchRecordsField('test query', ['name'], ['name'], 'people');

            expect(axios.get).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    params: expect.objectContaining({
                        prompt: 'TEST QUERY',
                    }),
                }),
            );
        });
    });

    describe('getPersonByCI', () => {
        it('should fetch person and format to PersonForm', async () => {
            const person = {
                id: 1,
                ci: '12345678',
                name: 'Test Person',
                birthday: '1990-01-01',
                civil_status: 'SOLTERO',
                disability: 'NINGUNA',
                education: 'UNIVERSIDAD',
                grade: '',
                is_anonymous: false,
                is_disabled: false,
                is_military: false,
                military_branch: '',
                military_unit: '',
                nationality: 'BOLIVIANA',
                occupation: 'ENGINEER',
                photo: 'photo.jpg',
                sex: 'HOMBRE',
            };

            vi.mocked(axios.get).mockResolvedValue({ data: person });

            const result = await getPersonByCI('12345678');

            expect(axios.get).toHaveBeenCalledWith('http://localhost/api/people/12345678');
            expect(result).toEqual({
                ...person,
                photo: {
                    filename: 'photo.jpg',
                    type: 'existing',
                },
            });
        });

        it('should handle null photo', async () => {
            const mockPerson = {
                id: 1,
                ci: '12345678',
                name: 'Test Person',
                photo: null,
                birthday: '1990-01-01',
                civil_status: 'SOLTERO',
                disability: 'NINGUNA',
                education: '',
                grade: '',
                is_anonymous: false,
                is_disabled: false,
                is_military: false,
                military_branch: '',
                military_unit: '',
                nationality: 'BOLIVIANA',
                occupation: '',
                sex: 'HOMBRE',
            };

            vi.mocked(axios.get).mockResolvedValue({ data: mockPerson });

            const result = await getPersonByCI('12345678');

            expect(result.photo).toBeNull();
        });
    });

    describe('importExcel', () => {
        it('should post FormData with correct headers', async () => {
            const data = { success: true };
            const formData = new FormData();
            formData.append('file', createMockFile());

            vi.mocked(axios.post).mockResolvedValue({ data: data });

            const result = await importExcel(formData);

            expect(axios.post).toHaveBeenCalledWith('http://localhost/reports.import', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            expect(result).toEqual(data);
        });
    });

    describe('getGraphStatisticsFilters', () => {
        it('should fetch statistics filters with params', async () => {
            const data = { filters: [] };
            const params = new URLSearchParams({ unit: 'felcc' });

            vi.mocked(axios.get).mockResolvedValue({ data: data });

            const result = await getGraphStatisticsFilters(params);

            expect(axios.get).toHaveBeenCalledWith('http://localhost/api/ranges', { params });
            expect(result).toEqual(data);
        });
    });

    describe('getGraphStatistics', () => {
        it('should fetch statistics with params', async () => {
            const data = { data: [] };
            const params = new URLSearchParams({ unit: 'felcc' });

            vi.mocked(axios.get).mockResolvedValue({ data: data });

            const result = await getGraphStatistics(params);

            expect(axios.get).toHaveBeenCalledWith('http://localhost/api/statistics', { params });
            expect(result).toEqual(data);
        });
    });
});
