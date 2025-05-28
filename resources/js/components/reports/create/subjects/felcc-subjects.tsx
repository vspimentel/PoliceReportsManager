import { AnyPivot, PersonDataForm } from '@/types/modules/people/people';
import Section from '../../../ui/section';
import PersonForm from '@/components/people/create/person-form';
import { ReportForm } from '@/types/modules/reports/reports';
import { AnyComplementForm } from '@/types/modules/reports/complements';

export default function FELCCSubjectsForm({ people, setData, reportClass }: { people: PersonDataForm<AnyPivot>[], setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string }) {
    return (
        <>
            <Section title={'Datos de los sindicados'}>
                {people
                    .map((person, index) => ({ person, index }))
                    .filter(({ person }) => person.pivot.role === 'Sindicado')
                    .map(({ person, index }) => (
                        <PersonForm key={index} setData={setData} reportClass={reportClass} index={index} person={person} />
                    ))}
            </Section>
            <Section title={'Datos de las víctimas'}>
                {people
                    .map((person, index) => ({ person, index }))
                    .filter(({ person }) => person.pivot.role === 'Víctima')
                    .map(({ person, index }) => (
                        <PersonForm key={index} setData={setData} reportClass={reportClass} index={index} person={person} />
                    ))}
            </Section>
        </>
    );
}