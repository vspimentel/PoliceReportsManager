import { AnyComplement } from "@/types/modules/reports/complements";
import { Report } from "@/types/modules/reports/reports";
import { FELCCPivot, Person } from "@/types/modules/people/people";
import FELCCSubjectsData from "./felcc-subjects-data";

export default function SubjectsData({ report }: { report: Report<AnyComplement> }) {
    return (
        <>
            {report.report_class === 'felcc_report' &&
                (<FELCCSubjectsData people={report.complement.people as Person<FELCCPivot>[]} reportClass={report.report_class} />)}
        </>
    )
}