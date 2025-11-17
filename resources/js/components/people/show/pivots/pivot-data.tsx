import { Person } from '@/types/modules/people/people';
import { AnyPivot, FELCCPivot, FELCVPivot } from '@/types/modules/people/pivots';
import FELCCPivotData from './felcc-pivot-data';
import FELCVPivotData from './felcv-pivot-data';

const PivotData = ({ person, type }: { person: Person<AnyPivot>; type: string }) => {
    return (
        <>
            {type === 'felcc' && <FELCCPivotData person={person as Person<FELCCPivot>} />}
            {type === 'felcv' && <FELCVPivotData person={person as Person<FELCVPivot>} />}
        </>
    );
};

export default PivotData;
