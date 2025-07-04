import { FELCVPivot, Person } from '@/types/modules/people/people';
import Section from '../../../ui/section';
import PersonData from '@/components/people/show/person-data';

export default function FELCVSubjectsData({ people, reportClass }: { people: Person<FELCVPivot>[], reportClass: string }) {
    return (
        <>
            {people.some((person) => person.pivot.role === 'SINDICADO') && (
                <Section title={'Sindicados'}>
                    {people
                        .filter((person) => person.pivot.role === 'SINDICADO')
                        .map((person, i) => (
                            <PersonData key={i} person={person as Person<FELCVPivot>} showMilitaryData={true} reportClass={reportClass} />
                        ))}
                </Section>
            )}
            {people.some((person) => person.pivot.role === 'VICTIMA') && (
                <Section title={'Víctimas'}>
                    {people
                        .filter((person) => person.pivot.role === 'VICTIMA')
                        .map((person, i) => (
                            <PersonData key={i} person={person as Person<FELCVPivot>} reportClass={reportClass} />
                        ))}
                </Section>
            )}
        </>
    );
}
