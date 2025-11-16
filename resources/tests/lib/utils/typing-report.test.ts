import { getComplementForm } from '@/lib/utils/typing-report';
import { describe, expect, it } from 'vitest';

describe('typing-report utils', () => {
    describe('getComplementForm', () => {
        it('should create FELCC complement form with defaults', () => {
            const result = getComplementForm('felcc');

            expect(result).toMatchObject({
                cause: '',
                death_cause: '',
                division: '',
                felcc_unit: '',
                instrument: '',
                means: '',
                nature: '',
                trafficking_purpose: '',
                properties: [],
            });
            expect(result.people).toHaveLength(2);
            expect(result.people[0].pivot.role).toBe('VICTIMA');
            expect(result.people[1].pivot.role).toBe('SINDICADO');
        });

        it('should create FELCV complement form with defaults', () => {
            const result = getComplementForm('felcv');

            expect(result).toMatchObject({
                nature: '',
                division: '',
                felcv_unit: '',
                aggression_type: '',
                violence_type: '',
                minors_situation: '',
                teenage_pregnancy: false,
            });
            expect(result.people).toHaveLength(2);
            expect(result.people[0].pivot.role).toBe('VICTIMA');
            expect(result.people[1].pivot.role).toBe('SINDICADO');
        });

        it('should use existing FELCC complement data', () => {
            const existing = {
                cause: 'TEST CAUSE',
                death_cause: 'TEST DEATH',
                division: 'HOMICIDIOS',
                felcc_unit: 'LA PAZ',
                instrument: 'ARMA',
                means: 'DISPARO',
                nature: 'ASESINATO',
                trafficking_purpose: '',
                properties: [],
                people: [],
            };

            const result = getComplementForm('felcc', existing as any);

            expect(result).toMatchObject({
                cause: 'TEST CAUSE',
                death_cause: 'TEST DEATH',
                division: 'HOMICIDIOS',
                felcc_unit: 'LA PAZ',
                instrument: 'ARMA',
                means: 'DISPARO',
                nature: 'ASESINATO',
                trafficking_purpose: '',
                properties: [],
            });
        });

        it('should use existing FELCV complement data', () => {
            const existing = {
                nature: 'VIOLENCIA FÍSICA',
                division: 'VIOLENCIA FAMILIAR',
                felcv_unit: 'LA PAZ',
                aggression_type: 'GOLPES',
                violence_type: 'FÍSICA',
                minors_situation: 'NINGUNO',
                teenage_pregnancy: true,
                people: [],
            };

            const result = getComplementForm('felcv', existing as any);

            expect(result).toMatchObject({
                nature: 'VIOLENCIA FÍSICA',
                division: 'VIOLENCIA FAMILIAR',
                felcv_unit: 'LA PAZ',
                aggression_type: 'GOLPES',
                violence_type: 'FÍSICA',
                minors_situation: 'NINGUNO',
                teenage_pregnancy: true,
            });
        });

        it('should throw error for unknown complement type', () => {
            expect(() => getComplementForm('unknown')).toThrow('Tipo de complemento desconocido: unknown');
        });
    });
});
