import { FELCCPivot, Person } from '@/types/modules/people/people';
import PersonFELCCData from '../people/complements/person-felcc-data';
import Section from '../ui/section';

export default function FELCCPeopleData({ people }: { people: Person<FELCCPivot>[] }) {
    return (
        <>
            {people.some((person) => person.pivot.role === 'Sindicado') && (
                <Section title={'Sindicados'}>
                    {people
                        .filter((person) => person.pivot.role === 'Sindicado')
                        .map((person, i) => (
                            <PersonFELCCData key={i} person={person as Person<FELCCPivot>} />
                        ))}
                </Section>
            )}
            {people.some((person) => person.pivot.role === 'Víctima') && (
                <Section title={'Víctimas'}>
                    {people
                        .filter((person) => person.pivot.role === 'Víctima')
                        .map((person, i) => (
                            <PersonFELCCData key={i} person={person as Person<FELCCPivot>} />
                        ))}
                </Section>
            )}
        </>
    );
}
