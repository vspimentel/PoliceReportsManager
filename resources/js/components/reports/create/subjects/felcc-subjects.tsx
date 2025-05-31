import { AnyPivot, PersonDataForm } from '@/types/modules/people/people';
import Section from '../../../ui/section';
import PersonForm from '@/components/people/create/person-form';
import { ReportForm } from '@/types/modules/reports/reports';
import { AnyComplementForm } from '@/types/modules/reports/complements';
import CheckboxLabel from '@/components/ui/checkbox-label';
import { useCallback, useEffect, useState } from 'react';
import InputLabel from '@/components/ui/input-label';
import { extractValueFromEvent } from '@/lib/utils/common';
import { Icon } from '@/components/ui/icon';
import { PlusCircleIcon } from 'lucide-react';
import { getPeopleForm } from '@/lib/utils/typing';

export default function FELCCSubjectsForm({ people, setData, reportClass }: { people: PersonDataForm<AnyPivot>[], setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string }) {
    const [showMilitaryData, setShowMilitaryData] = useState<{ [key: number]: boolean }>({});

    useEffect(() => {
        setData((data: ReportForm<AnyComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any, i: number) =>
                    !showMilitaryData[i]
                        ? { ...person, grade: '', military_branch: '', military_unit: '' }
                        : person
                ),
            }
        }));
    }, [showMilitaryData]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: ReportForm<AnyComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any, i: number) =>
                    i === index ? { ...person, [name]: value } : person
                ),
            },
        }));
    }, []);

    const handleAddPerson = useCallback((role: string) => {
        setData((data: ReportForm<AnyComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: [
                    ...data.complement.people,
                    getPeopleForm('FELCC', role)
                ]
            }
        }))

    }, []);

    return (
        <>
            <Section title={'Datos de los sindicados'}>
                {people
                    .map((person, index) => ({ person, index }))
                    .filter(({ person }) => person.pivot.role === 'Sindicado')
                    .map(({ person, index }) =>
                    (
                        <PersonForm key={index} setData={setData} reportClass={reportClass} index={index} person={person}>
                            <div className="w-full border border-primary-900 rounded-sm p-3 flex flex-col gap-2">
                                <CheckboxLabel>
                                    <CheckboxLabel.Box
                                        id={`military_data_${index}`}
                                        onChange={(e) => {
                                            handleChange(e, index)
                                            setShowMilitaryData((prev) => ({
                                                ...prev,
                                                [index]: e.target.checked
                                            }));
                                        }}
                                        name='is_military'
                                        defaultChecked={person.is_military}
                                    />
                                    <CheckboxLabel.Label htmlFor={`military_data_${index}`}>
                                        Perteneciente a la policía o fuerzas armadas
                                    </CheckboxLabel.Label>
                                </CheckboxLabel>
                                {showMilitaryData[index] && (
                                    <div className='grid grid-cols-3 gap-2'>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="grade">Grado jerárquico</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="grade"
                                                onChange={(e) => {
                                                    handleChange(e, index);
                                                }}
                                                defaultValue={person.grade}
                                            />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="military_branch">Fuerza militar</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="military_branch"
                                                onChange={(e) => {
                                                    handleChange(e, index);
                                                }}
                                                defaultValue={person.military_branch}
                                            />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="military_unit">Unidad donde trabaja</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="military_unit"
                                                onChange={(e) => {
                                                    handleChange(e, index);
                                                }}
                                                defaultValue={person.military_unit}
                                            />
                                        </InputLabel>
                                    </div>)}
                            </div>
                        </PersonForm>
                    )
                    )}
                <div
                    className='w-full border-dashed border p-3 flex justify-center gap-2 items-center border-gray-500 rounded-sm text-gray-500 cursor-pointer hover:border-gray-700 hover:text-gray-700'
                    onClick={() => { handleAddPerson('Sindicado') }}
                >
                    <Icon iconNode={PlusCircleIcon} />
                    <span>Agregar sindicado</span>
                </div>
            </Section>
            <Section title={'Datos de las víctimas'}>
                {people
                    .map((person, index) => ({ person, index }))
                    .filter(({ person }) => person.pivot.role === 'Víctima')
                    .map(({ person, index }) => (
                        <PersonForm key={index} setData={setData} reportClass={reportClass} index={index} person={person}>
                            <div className="w-full border border-primary-900 rounded-sm p-3">
                                <CheckboxLabel>
                                    <CheckboxLabel.Box
                                        id={`is_anonymous_${index}`}
                                        onChange={(event) => {
                                            handleChange(event, index)
                                        }}
                                        name='is_anonymous'
                                        defaultChecked={person.is_anonymous}
                                    />
                                    <CheckboxLabel.Label htmlFor={`is_anonymous_${index}`}>Víctima protegida bajo anonimato (No se mostrará en la lista de perfiles)</CheckboxLabel.Label>
                                </CheckboxLabel>
                            </div>
                        </PersonForm>
                    ))}
                <div
                    className='w-full border-dashed border p-3 flex justify-center gap-2 items-center border-gray-500 rounded-sm text-gray-500 cursor-pointer hover:border-gray-700 hover:text-gray-700'
                    onClick={() => { handleAddPerson('Víctima') }}
                >
                    <Icon iconNode={PlusCircleIcon} />
                    <span>Agregar víctima</span>
                </div>
            </Section>
        </>
    );
}