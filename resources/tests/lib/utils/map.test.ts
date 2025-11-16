import { extractPlaceResult } from '@/lib/utils/map';
import { describe, expect, it } from 'vitest';

describe('map utils', () => {
    describe('extractPlaceResult', () => {
        it('should extract street address with number', () => {
            const placeResults = {
                results: [
                    {
                        types: ['street_address'],
                        address_components: [
                            { types: ['route'], short_name: 'Calle Los Pinos' },
                            { types: ['street_number'], short_name: '123' },
                        ],
                    },
                ],
            };

            const result = extractPlaceResult(placeResults);
            expect(result.street).toBe('CALLE LOS PINOS N° 123');
        });

        it('should extract street address without number', () => {
            const placeResults = {
                results: [
                    {
                        types: ['street_address'],
                        address_components: [{ types: ['route'], short_name: 'Calle Los Pinos' }],
                    },
                ],
            };

            const result = extractPlaceResult(placeResults);
            expect(result.street).toBe('CALLE LOS PINOS');
        });

        it('should extract neighborhood', () => {
            const placeResults = {
                results: [
                    {
                        types: ['neighborhood'],
                        address_components: [{ types: ['neighborhood'], short_name: 'Sopocachi' }],
                    },
                ],
            };

            const result = extractPlaceResult(placeResults);
            expect(result.zone).toBe('SOPOCACHI');
        });

        it('should extract municipality', () => {
            const placeResults = {
                results: [
                    {
                        types: ['administrative_area_level_3'],
                        address_components: [{ types: ['administrative_area_level_3'], short_name: 'La Paz' }],
                    },
                ],
            };

            const result = extractPlaceResult(placeResults);
            expect(result.municipality).toBe('LA PAZ');
        });

        it('should extract province without prefix', () => {
            const placeResults = {
                results: [
                    {
                        types: ['administrative_area_level_2'],
                        address_components: [{ types: ['administrative_area_level_2'], short_name: 'Provincia de Murillo' }],
                    },
                ],
            };

            const result = extractPlaceResult(placeResults);
            expect(result.province).toBe('MURILLO');
        });

        it('should extract department without prefix', () => {
            const placeResults = {
                results: [
                    {
                        types: ['administrative_area_level_1'],
                        address_components: [{ types: ['administrative_area_level_1'], short_name: 'Departamento de La Paz' }],
                    },
                ],
            };

            const result = extractPlaceResult(placeResults);
            expect(result.department).toBe('LA PAZ');
        });

        it('should return empty strings for missing components', () => {
            const placeResults = {
                results: [],
            };

            const result = extractPlaceResult(placeResults);
            expect(result).toEqual({
                department: '',
                province: '',
                municipality: '',
                zone: '',
                street: '',
            });
        });

        it('should extract all components together', () => {
            const placeResults = {
                results: [
                    {
                        types: ['street_address'],
                        address_components: [
                            { types: ['route'], short_name: 'Av. 16 de Julio' },
                            { types: ['street_number'], short_name: '1490' },
                        ],
                    },
                    {
                        types: ['neighborhood'],
                        address_components: [{ types: ['neighborhood'], short_name: 'Centro' }],
                    },
                    {
                        types: ['administrative_area_level_3'],
                        address_components: [{ types: ['administrative_area_level_3'], short_name: 'La Paz' }],
                    },
                    {
                        types: ['administrative_area_level_2'],
                        address_components: [{ types: ['administrative_area_level_2'], short_name: 'Provincia de Murillo' }],
                    },
                    {
                        types: ['administrative_area_level_1'],
                        address_components: [{ types: ['administrative_area_level_1'], short_name: 'Departamento de La Paz' }],
                    },
                ],
            };

            const result = extractPlaceResult(placeResults);
            expect(result).toEqual({
                department: 'LA PAZ',
                province: 'MURILLO',
                municipality: 'LA PAZ',
                zone: 'CENTRO',
                street: 'AV. 16 DE JULIO N° 1490',
            });
        });
    });
});
