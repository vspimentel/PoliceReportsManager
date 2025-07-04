import { ReportForm } from "@/types/modules/reports/reports";
import PivotFELCCForm from "./pivot-felcc-form";
import { AnyComplementForm, FELCCComplementForm, FELCVComplementForm } from "@/types/modules/reports/complements";
import { AnyPivot, FELCCPivot, FELCVPivot, PersonDataForm } from "@/types/modules/people/people";
import PivotFELCVForm from "./pivot-felcv-form";

export default function PivotForm({ setData, reportClass, index, person }: { setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string, index: number | string, person: PersonDataForm<AnyPivot> }) {
    return (
        <>
            {reportClass === 'felcc' && (<PivotFELCCForm setData={setData as React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>>} index={index} person={person as PersonDataForm<FELCCPivot>} />)}
            {reportClass === 'felcv' && (<PivotFELCVForm setData={setData as React.Dispatch<React.SetStateAction<ReportForm<FELCVComplementForm>>>} index={index} person={person as PersonDataForm<FELCVPivot>} />)}
        </>
    )
}