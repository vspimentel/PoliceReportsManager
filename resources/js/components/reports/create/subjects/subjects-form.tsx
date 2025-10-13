import FELCCSubjectsForm from "./felcc-subjects";
import FELCVSubjectsForm from "./felcv-subjects";
import { useReportContext } from "@/lib/hooks/use-report-context";

export default function SubjectsForm() {
    const { report } = useReportContext()
    return (
        <>
            {report.report_class === 'felcc' &&
                <FELCCSubjectsForm />
            }
            {report.report_class === 'felcv' &&
                <FELCVSubjectsForm />
            }
        </>
    );
}