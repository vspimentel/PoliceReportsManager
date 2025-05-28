import { AnyPivot, FELCCPivot, Person } from '@/types/modules/people/people';
import PivotFELCCData from './pivot-felcc-data';

export default function PivotData({ person, type }: { person: Person<AnyPivot>, type: string }) {
    return (
        <>
            {type === 'felcc_report' && <PivotFELCCData person={person as Person<FELCCPivot>} />}
        </>
    )
}