import { Person } from '@/types/modules/people/people';
import { FELCCPivot, FELCVPivot } from '@/types/modules/people/pivots';
import { AnyComplement, FELCCComplement, FELCVComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import FELCCSubjectsData from './felcc-subjects-data';
import FELCVSubjectsData from './felcv-subjects-data';

const SubjectsData = ({ report }: { report: Report<AnyComplement> }) => {
    return (
        <>
            {report.report_unit === 'felcc' && (
                <FELCCSubjectsData people={report.complement.people as Person<FELCCPivot>[]} report={report as Report<FELCCComplement>} />
            )}
            {report.report_unit === 'felcv' && (
                <FELCVSubjectsData people={report.complement.people as Person<FELCVPivot>[]} report={report as Report<FELCVComplement>} />
            )}
        </>
    );
};

export default SubjectsData;
