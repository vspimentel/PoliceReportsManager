import { AnyPivot, FELCCPivot, FELCVPivot, Person } from '@/types/modules/people/people';
import PivotFELCCData from './pivot-felcc-data';
import PivotFELCVData from './pivot-felcv-data';

export default function PivotData({ person, type }: { person: Person<AnyPivot>, type: string }) {
    return (
        <>
            {type === 'felcc' && <PivotFELCCData person={person as Person<FELCCPivot>} />}
            {type === 'felcv' && <PivotFELCVData person={person as Person<FELCVPivot>} />}
        </>
    )
}