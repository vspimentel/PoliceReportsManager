import { useReportContext } from '@/lib/hooks/use-report-context';
import FELCCSubjectsForm from './felcc-subjects-form';
import FELCVSubjectsForm from './felcv-subjects-form';

const SubjectsForm = () => {
    const { report } = useReportContext();
    return (
        <>
            {report.report_unit === 'felcc' && <FELCCSubjectsForm />}
            {report.report_unit === 'felcv' && <FELCVSubjectsForm />}
        </>
    );
};

export default SubjectsForm;
