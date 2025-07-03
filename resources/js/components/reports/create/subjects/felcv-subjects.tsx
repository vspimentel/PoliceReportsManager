import PersonForm from '@/components/people/create/person-form';
import CheckboxLabel from '@/components/ui/checkbox-label';
import { Icon } from '@/components/ui/icon';
import InputLabel from '@/components/ui/input-label';
import Select from '@/components/ui/select';
import { extractValueFromEvent } from '@/lib/utils/common';
import { FELCVPivot, PersonDataForm } from '@/types/modules/people/people';
import { AnyComplementForm, FELCVComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { PlusCircleIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import Section from '../../../ui/section';
import { usePage } from '@inertiajs/react';
import { getPeopleForm } from '@/lib/utils/typing-person';

export default function FELCVSubjectsForm({
    people,
    setData,
    reportClass,
}: {
    people: PersonDataForm<FELCVPivot>[];
    setData: React.Dispatch<React.SetStateAction<ReportForm<FELCVComplementForm>>>;
    reportClass: string;
}) {
    const [showMilitaryData, setShowMilitaryData] = useState<{ [key: number]: boolean }>({});
    const errors = usePage().props.errors as Record<string, string>;

    useEffect(() => {
        setData((data: ReportForm<FELCVComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any, i: number) =>
                    !showMilitaryData[i] ? { ...person, grade: '', military_branch: '', military_unit: '' } : { ...person, military_branch: 'EJÉRCITO' },
                ),
            },
        }));
    }, [showMilitaryData]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, index: number) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: ReportForm<FELCVComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any, i: number) => (i === index ? { ...person, [name]: value } : person)),
            },
        }));
    }, []);

    const handleAddPerson = useCallback((role: string) => {
        setData((data: ReportForm<FELCVComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: [...data.complement.people, getPeopleForm('felcc', role) as PersonDataForm<FELCVPivot>],
            },
        }));
    }, []);

    return (
        <>
            <Section title={'Datos de los sindicados'}>
                {people
                    .map((person, index) => ({ person, index }))
                    .filter(({ person }) => person.pivot.role === 'SINDICADO')
                    .map(({ person, index }) => (
                        <PersonForm key={`s-${index}`} setData={setData as React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>} reportClass={reportClass} index={index} person={person}>
                            <div className="border-primary-900 flex w-full flex-col gap-2 rounded-sm border p-3">
                                <CheckboxLabel>
                                    <CheckboxLabel.Box
                                        id={`military_data_${index}`}
                                        onChange={(e) => {
                                            handleChange(e, index);
                                            setShowMilitaryData((prev) => ({
                                                ...prev,
                                                [index]: e.target.checked,
                                            }));
                                        }}
                                        name="is_military"
                                        defaultChecked={person.is_military}
                                    />
                                    <CheckboxLabel.Label htmlFor={`military_data_${index}`}>
                                        Perteneciente a la policía o fuerzas armadas
                                    </CheckboxLabel.Label>
                                </CheckboxLabel>
                                {showMilitaryData[index] && (
                                    <div className="grid grid-cols-3 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="grade">Grado jerárquico</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="grade"
                                                error={!!errors[`grade_${index}`]}
                                                onChange={(e) => {
                                                    handleChange(e, index);
                                                }}
                                                defaultValue={person.grade}
                                            />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="military_branch">Fuerza militar</InputLabel.Label>
                                            <Select
                                                onChange={(e) => {
                                                    handleChange(e, index);
                                                }}

                                                error={!!errors[`military_branch_${index}`]}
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
                                            <InputLabel.Label htmlFor="military_unit">Unidad donde trabaja</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="military_unit"
                                                error={!!errors[`military_unit_${index}`]}
                                                onChange={(e) => {
                                                    handleChange(e, index);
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
                {people
                    .map((person, index) => ({ person, index }))
                    .filter(({ person }) => person.pivot.role === 'VICTIMA')
                    .map(({ person, index }) => (
                        <PersonForm key={`v-${index}`} setData={setData as React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>} reportClass={reportClass} index={index} person={person}>
                            <div className="border-primary-900 w-full rounded-sm border p-3">
                                <CheckboxLabel>
                                    <CheckboxLabel.Box
                                        id={`protection_given_${index}`}
                                        onChange={(event) => {
                                            handleChange(event, index);
                                        }}
                                        name="protection_given"
                                        defaultChecked={person.pivot.protection_given}
                                    />
                                    <CheckboxLabel.Label htmlFor={`protection_given_${index}`}>
                                        Se otorgaron medidas de protección
                                    </CheckboxLabel.Label>
                                </CheckboxLabel>
                            </div>
                            <div className="border-primary-900 w-full rounded-sm border p-3">
                                <CheckboxLabel>
                                    <CheckboxLabel.Box
                                        id={`is_anonymous_${index}`}
                                        onChange={(event) => {
                                            handleChange(event, index);
                                        }}
                                        name="is_anonymous"
                                        defaultChecked={person.is_anonymous}
                                    />
                                    <CheckboxLabel.Label htmlFor={`is_anonymous_${index}`}>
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
