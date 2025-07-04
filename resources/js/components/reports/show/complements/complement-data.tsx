import { AnyComplement, FELCCComplement, FELCVComplement } from "@/types/modules/reports/complements";
import { Report } from "@/types/modules/reports/reports";
import FELCCComplementData from "./felcc-complement-data";
import FELCVComplementData from "./felcv-complement-data";

export default function ComplementData({ report }: { report: Report<AnyComplement> }) {
    return (
        <>
            {report.report_class === 'felcc' &&
                (<FELCCComplementData report={report as Report<FELCCComplement>} />)}
            {report.report_class === 'felcv' &&
                (<FELCVComplementData report={report as Report<FELCVComplement>} />)}
        </>
    )
}