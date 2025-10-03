import { AnyComplement, FELCCComplement, FELCVComplement } from "@/types/modules/reports/complements";
import { Report } from "@/types/modules/reports/reports";
import { FELCCPivot, FELCVPivot, Person } from "@/types/modules/people/people";
import FELCCSubjectsData from "./felcc-subjects-data";
import FELCVSubjectsData from "./felcv-subjects-data";

export default function SubjectsData({ report }: { report: Report<AnyComplement> }) {
    return (
        <>
            {report.report_class === 'felcc' &&
                (<FELCCSubjectsData people={report.complement.people as Person<FELCCPivot>[]} report={report as Report<FELCCComplement>} />)}
            {report.report_class === 'felcv' &&
                (<FELCVSubjectsData people={report.complement.people as Person<FELCVPivot>[]} report={report as Report<FELCVComplement>} />)}
        </>
    )
}