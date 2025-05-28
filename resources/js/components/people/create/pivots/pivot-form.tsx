import { ReportForm } from "@/types/modules/reports/reports";
import PivotFELCCForm from "./pivot-felcc-form";
import { AnyComplementForm, FELCCComplementForm } from "@/types/modules/reports/complements";
import { AnyPivot, FELCCPivot, PersonDataForm } from "@/types/modules/people/people";

export default function PivotForm({ setData, reportClass, index, person }: { setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string, index: number, person: PersonDataForm<AnyPivot> }) {
    return (
        <>
            {reportClass === 'felcc_report' && (<PivotFELCCForm setData={setData as React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>>} index={index} person={person as PersonDataForm<FELCCPivot>} />)}
        </>
    )
}