import { useReportContext } from '@/lib/hooks/use-report-context';
import FELCVComplementForm from './felcv-complement-form';
import FELCCComplementForm from './felcc-complement-form';

const ComplementForm = () => {
    const { report } = useReportContext();
    return (
        <>
            {report.report_unit === 'felcc' && <FELCCComplementForm />}
            {report.report_unit === 'felcv' && <FELCVComplementForm />}
        </>
    );
};

export default ComplementForm;
