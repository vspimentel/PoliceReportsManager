import PivotFELCCForm from "./pivot-felcc-form";
import { PersonForm } from "@/types/modules/people/people";
import PivotFELCVForm from "./pivot-felcv-form";
import { useReportContext } from "@/lib/hooks/use-report-context";
import { AnyPivot, FELCCPivot, FELCVPivot } from "@/types/modules/people/pivots";

const PivotForm = ({ index, id, person }: { index: number | string, id: number | string, person: PersonForm<AnyPivot> }) => {
    const { report } = useReportContext();
    return (
        <>
            {report.report_unit === 'felcc' && (<PivotFELCCForm index={index} id={id} person={person as PersonForm<FELCCPivot>} />)}
            {report.report_unit === 'felcv' && (<PivotFELCVForm index={index} id={id} person={person as PersonForm<FELCVPivot>} />)}
        </>
    )
}

export default PivotForm;