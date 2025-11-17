import { useReportContext } from '@/lib/hooks/use-report-context';
import { PersonForm } from '@/types/modules/people/people';
import { AnyPivot, FELCCPivot, FELCVPivot } from '@/types/modules/people/pivots';
import FELCCPivotForm from './felcc-pivot-form';
import FELCVPivotForm from './felcv-pivot-form';

const PivotForm = ({ index, id, person }: { index: number | string; id: number | string; person: PersonForm<AnyPivot> }) => {
    const { report } = useReportContext();
    return (
        <>
            {report.report_unit === 'felcc' && <FELCCPivotForm index={index} id={id} person={person as PersonForm<FELCCPivot>} />}
            {report.report_unit === 'felcv' && <FELCVPivotForm index={index} id={id} person={person as PersonForm<FELCVPivot>} />}
        </>
    );
};

export default PivotForm;
