import { useReportContext } from '@/lib/hooks/use-report-context';
import ComplementFELCCForm from './complement-felcc-form';
import ComplementFELCVForm from './complement-felcv-form';

const ComplementForm = () => {
    const { report } = useReportContext();
    return (
        <>
            {report.report_unit === 'felcc' && <ComplementFELCCForm />}
            {report.report_unit === 'felcv' && <ComplementFELCVForm />}
        </>
    );
};

export default ComplementForm;
