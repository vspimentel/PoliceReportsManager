import ComplementFELCCForm from "./complement-felcc-form";
import ComplementFELCVForm from "./complement-felcv-form";
import { useReportContext } from "@/lib/hooks/use-report-context";

export default function ComplementForm() {
    const { report } = useReportContext();
    return (
        <>
            {report.report_class === 'felcc' && <ComplementFELCCForm />}

            {report.report_class === 'felcv' && <ComplementFELCVForm />}
        </>
    );
}