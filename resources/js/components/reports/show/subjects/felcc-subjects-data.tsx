import { FELCCPivot, Person } from '@/types/modules/people/people';
import Section from '../../../ui/section';
import PersonData from '@/components/people/show/person-data';

export default function FELCCSubjectsData({ people, reportClass }: { people: Person<FELCCPivot>[], reportClass: string }) {
    return (
        <>
            {people.some((person) => person.pivot.role === 'Sindicado') && (
                <Section title={'Sindicados'}>
                    {people
                        .filter((person) => person.pivot.role === 'Sindicado')
                        .map((person, i) => (
                            <PersonData key={i} person={person as Person<FELCCPivot>} reportClass={reportClass} />
                        ))}
                </Section>
            )}
            {people.some((person) => person.pivot.role === 'Víctima') && (
                <Section title={'Víctimas'}>
                    {people
                        .filter((person) => person.pivot.role === 'Víctima')
                        .map((person, i) => (
                            <PersonData key={i} person={person as Person<FELCCPivot>} reportClass={reportClass} />
                        ))}
                </Section>
            )}
        </>
    );
}
