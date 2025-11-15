import PersonData from '@/components/people/show/person-data';
import { Person } from '@/types/modules/people/people';
import { FELCCPivot } from '@/types/modules/people/pivots';
import { FELCCComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import Section from '../../../ui/section';

const FELCCSubjectsData = ({ people, report }: { people: Person<FELCCPivot>[]; report: Report<FELCCComplement> }) => {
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
};

export default FELCCSubjectsData;
