import PersonForm from '@/components/people/create/person-form';
import CheckboxLabel from '@/components/ui/checkbox-label';
import { Icon } from '@/components/ui/icon';
import InputLabel from '@/components/ui/input-label';
import Select from '@/components/ui/select';
import { extractValueFromEvent } from '@/lib/utils/common';
import { FELCVPivot, PersonForm as PersonFormType } from '@/types/modules/people/people';
import { AnyComplementForm, FELCVComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { PlusCircleIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo } from 'react';
import Section from '../../../ui/section';
import { usePage } from '@inertiajs/react';
import { getPeopleForm } from '@/lib/utils/typing-person';

export default function FELCVSubjectsForm({
    people,
    setData,
    reportClass,
}: {
    people: PersonFormType<FELCVPivot>[];
    setData: React.Dispatch<React.SetStateAction<ReportForm<FELCVComplementForm>>>;
    reportClass: string;
}) {
    const errors = usePage().props.errors as Record<string, string>;

    const militaryData = useMemo(() => {
        people.map((person) => person.is_military);
    }, [people]);

    useEffect(() => {
        setData((data: ReportForm<FELCVComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any) =>
                    !person.is_military ? { ...person, grade: '', military_branch: '', military_unit: '' } : { ...person, military_branch: 'EJÉRCITO' },
                ),
            },
        }));
    }, [militaryData]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, index: number | string) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: ReportForm<FELCVComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any) => (person.id === index ? { ...person, [name]: value } : person)),
            },
        }));
    }, []);

    const handleAddPerson = useCallback((role: string) => {
        setData((data: ReportForm<FELCVComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: [...data.complement.people, getPeopleForm('felcc', role) as PersonFormType<FELCVPivot>],
            },
        }));
    }, []);

    return (
        <>
            <Section title={'Datos de los sindicados'}>
                {people.filter((person) => person.pivot.role === 'SINDICADO')
                    .map((person) => (
                        <PersonForm
                            key={person.id}
                            setData={setData as React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>}
                            reportClass={reportClass}
                            index={person.id}
                            person={person}
                        >
                            <div className="border-primary-900 flex w-full flex-col gap-2 rounded-sm border p-3">
                                <CheckboxLabel>
                                    <CheckboxLabel.Box
                                        id={`military_data_${person.id}`}
                                        onChange={(e) => {
                                            handleChange(e, person.id);

                                        }}
                                        name="is_military"
                                        defaultChecked={person.is_military}
                                    />
                                    <CheckboxLabel.Label htmlFor={`military_data_${person.id}`}>
                                        Perteneciente a la policía o fuerzas armadas
                                    </CheckboxLabel.Label>
                                </CheckboxLabel>
                                {person.is_military && (
                                    <div className="grid grid-cols-3 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="grade">Grado jerárquico</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="grade"
                                                error={!!errors[`grade_${person.id}`]}
                                                onChange={(e) => {
                                                    handleChange(e, person.id);
                                                }}
                                                defaultValue={person.grade}
                                            />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="military_branch">Fuerza militar</InputLabel.Label>
                                            <Select
                                                onChange={(e) => {
                                                    handleChange(e, person.id);
                                                }}

                                                error={!!errors[`military_branch_${person.id}`]}
                                                name="military_branch"
                                                defaultValue={person.military_branch}
                                            >
                                                <Select.Option value="EJÉRCITO">EJÉRCITO</Select.Option>
                                                <Select.Option value="FUERZA AÉREA">FUERZA AÉREA</Select.Option>
                                                <Select.Option value="ARMADA BOLIVIANA">ARMADA BOLIVIANA</Select.Option>
                                                <Select.Option value="POLICÍA BOLIVIANA">POLICÍA BOLIVIANA</Select.Option>
                                            </Select>
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="military_unit">Unidad</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="military_unit"
                                                error={!!errors[`military_unit_${person.id}`]}
                                                onChange={(e) => {
                                                    handleChange(e, person.id);
                                                }}
                                                defaultValue={person.military_unit}
                                            />
                                        </InputLabel>
                                    </div>
                                )}
                            </div>
                        </PersonForm>
                    ))}
                <div
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-gray-500 p-3 text-gray-500 hover:border-gray-700 hover:text-gray-700"
                    onClick={() => {
                        handleAddPerson('SINDICADO');
                    }}
                >
                    <Icon iconNode={PlusCircleIcon} />
                    <span>Agregar sindicado</span>
                </div>
            </Section>
            <Section title={'Datos de las víctimas'}>
                {people.filter((person) => person.pivot.role === 'VICTIMA')
                    .map((person) => (
                        <PersonForm
                            key={person.id}
                            setData={setData as React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>}
                            reportClass={reportClass}
                            index={person.id}
                            person={person}
                        >
                            <div className="border-primary-900 w-full rounded-sm border p-3">
                                <CheckboxLabel>
                                    <CheckboxLabel.Box
                                        id={`protection_given_${person.id}`}
                                        onChange={(event) => {
                                            handleChange(event, person.id);
                                        }}
                                        name="protection_given"
                                        defaultChecked={person.pivot.protection_given}
                                    />
                                    <CheckboxLabel.Label htmlFor={`protection_given_${person.id}`}>
                                        Se otorgaron medidas de protección a la víctima
                                    </CheckboxLabel.Label>
                                </CheckboxLabel>
                            </div>
                            <div className="border-primary-900 w-full rounded-sm border p-3">
                                <CheckboxLabel>
                                    <CheckboxLabel.Box
                                        id={`is_anonymous_${person.id}`}
                                        onChange={(event) => {
                                            handleChange(event, person.id);
                                        }}
                                        name="is_anonymous"
                                        defaultChecked={person.is_anonymous}
                                    />
                                    <CheckboxLabel.Label htmlFor={`is_anonymous_${person.id}`}>
                                        Víctima protegida bajo anonimato (No se mostrará en la lista de perfiles)
                                    </CheckboxLabel.Label>
                                </CheckboxLabel>
                            </div>
                        </PersonForm>
                    ))}
                <div
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-gray-500 p-3 text-gray-500 hover:border-gray-700 hover:text-gray-700"
                    onClick={() => {
                        handleAddPerson('VICTIMA');
                    }}
                >
                    <Icon iconNode={PlusCircleIcon} />
                    <span>Agregar víctima</span>
                </div>
            </Section>
        </>
    );
}
