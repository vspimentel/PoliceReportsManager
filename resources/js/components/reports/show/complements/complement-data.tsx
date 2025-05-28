import { AnyComplement, FELCCComplement } from "@/types/modules/reports/complements";
import { Report } from "@/types/modules/reports/reports";
import FELCCComplementData from "./felcc-complement-data";

export default function ComplementData({ report }: { report: Report<AnyComplement> }) {
    return (
        <>
            {report.report_class === 'felcc_report' &&
                (<FELCCComplementData report={report as Report<FELCCComplement>} />)}
        </>
    )
}