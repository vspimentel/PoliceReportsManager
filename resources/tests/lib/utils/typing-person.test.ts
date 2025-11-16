import { getPeopleForm, getPivotForm } from '@/lib/utils/typing-person';
import { describe, expect, it } from 'vitest';

describe('typing-person utils', () => {
    describe('getPeopleForm', () => {
        it('should create FELCC person form with correct defaults', () => {
            const result = getPeopleForm('felcc', 'VICTIMA');

            expect(result).toMatchObject({
                birthday: '',
                ci: '',
                civil_status: 'SOLTERO',
                disability: 'NINGUNA',
                education: '',
                grade: '',
                is_anonymous: false,
                is_disabled: false,
                is_military: false,
                military_branch: '',
                military_unit: '',
                name: '',
                nationality: '',
                occupation: '',
                photo: null,
                sex: 'HOMBRE',
                pivot: {
                    alias: '',
                    legal_status: 'LIBRE',
                    modus_operandi: '',
                    role: 'VICTIMA',
                    temperance: 'SOBRIO',
                    victim_relation: '',
                },
            });
            expect(result.id).toBeDefined();
        });

        it('should create FELCV person form with correct defaults', () => {
            const result = getPeopleForm('felcv', 'SINDICADO');

            expect(result).toMatchObject({
                birthday: '',
                ci: '',
                civil_status: 'SOLTERO',
                disability: 'NINGUNA',
                education: '',
                grade: '',
                is_anonymous: false,
                is_disabled: false,
                is_military: false,
                military_branch: '',
                military_unit: '',
                name: '',
                nationality: '',
                occupation: '',
                photo: null,
                sex: 'HOMBRE',
                pivot: {
                    legal_status: '',
                    temperance: 'SOBRIO',
                    days_off: '',
                    victim_relation: '',
                    protection_given: false,
                    cause: '',
                    instrument: '',
                    role: 'SINDICADO',
                },
            });
            expect(result.id).toBeDefined();
        });

        it('should generate unique IDs for each person', () => {
            const person1 = getPeopleForm('felcc', 'VICTIMA');
            const person2 = getPeopleForm('felcc', 'VICTIMA');

            expect(person1.id).not.toBe(person2.id);
        });
    });

    describe('getPivotForm', () => {
        it('should create FELCC pivot form', () => {
            const result = getPivotForm('felcc', 'VICTIMA');

            expect(result).toEqual({
                alias: '',
                legal_status: 'LIBRE',
                modus_operandi: '',
                role: 'VICTIMA',
                temperance: 'SOBRIO',
                victim_relation: '',
            });
        });

        it('should create FELCV pivot form', () => {
            const result = getPivotForm('felcv', 'SINDICADO');

            expect(result).toEqual({
                legal_status: '',
                temperance: 'SOBRIO',
                days_off: '',
                victim_relation: '',
                protection_given: false,
                cause: '',
                instrument: '',
                role: 'SINDICADO',
            });
        });

        it('should throw error for unknown unit', () => {
            expect(() => getPivotForm('unknown', 'VICTIMA')).toThrow('Unidad desconocida: unknown');
        });
    });
});
