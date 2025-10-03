import { FELCVPivot, Person } from '@/types/modules/people/people';
import Section from '../../../ui/section';
import PersonData from '@/components/people/show/person-data';
import { FELCVComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';

export default function FELCVSubjectsData({ people, report }: { people: Person<FELCVPivot>[], report: Report<FELCVComplement> }) {
    return (
        <>
            {people.some((person) => person.pivot.role === 'SINDICADO') && (
                <Section title={'Sindicados'}>
                    {people
                        .filter((person) => person.pivot.role === 'SINDICADO')
                        .map((person, i) => (
                            <PersonData key={i} person={person} showMilitaryData={true} report={report} />
                        ))}
                </Section>
            )}
            {people.some((person) => person.pivot.role === 'VICTIMA') && (
                <Section title={'Víctimas'}>
                    {people
                        .filter((person) => person.pivot.role === 'VICTIMA')
                        .map((person, i) => (
                            <PersonData key={i} person={person} report={report} />
                        ))}
                </Section>
            )}
        </>
    );
}
