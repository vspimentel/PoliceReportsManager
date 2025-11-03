import { Person } from '@/types/modules/people/people';
import PivotFELCCData from './pivot-felcc-data';
import PivotFELCVData from './pivot-felcv-data';
import { AnyPivot, FELCCPivot, FELCVPivot } from '@/types/modules/people/pivots';

const PivotData = ({ person, type }: { person: Person<AnyPivot>, type: string }) => {
    return (
        <>
            {type === 'felcc' && <PivotFELCCData person={person as Person<FELCCPivot>} />}
            {type === 'felcv' && <PivotFELCVData person={person as Person<FELCVPivot>} />}
        </>
    )
}

export default PivotData;