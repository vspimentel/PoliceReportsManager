import PivotFELCCForm from "./pivot-felcc-form";
import { AnyPivot, FELCCPivot, FELCVPivot, PersonForm } from "@/types/modules/people/people";
import PivotFELCVForm from "./pivot-felcv-form";
import { useReportContext } from "@/lib/hooks/use-report-context";

export default function PivotForm({ index, person }: { index: number | string, person: PersonForm<AnyPivot> }) {
    const { report } = useReportContext();
    return (
        <>
            {report.report_class === 'felcc' && (<PivotFELCCForm index={index} person={person as PersonForm<FELCCPivot>} />)}
            {report.report_class === 'felcv' && (<PivotFELCVForm index={index} person={person as PersonForm<FELCVPivot>} />)}
        </>
    )
}