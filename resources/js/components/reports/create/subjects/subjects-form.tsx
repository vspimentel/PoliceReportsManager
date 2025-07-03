import { AnyComplementForm, FELCCComplementForm, FELCVComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import FELCCSubjectsForm from "./felcc-subjects";
import { FELCCPivot, FELCVPivot, PersonDataForm } from "@/types/modules/people/people";
import FELCVSubjectsForm from "./felcv-subjects";

export default function SubjectsForm({ complement, setData, reportClass }: { complement: AnyComplementForm, setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string }) {
    console.log(reportClass);
    return (
        <>
            {reportClass === 'felcc' && (
                <FELCCSubjectsForm people={complement.people as PersonDataForm<FELCCPivot>[]} setData={setData as React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>>} reportClass={reportClass} />
            )}
            {reportClass === 'felcv' && (
                <FELCVSubjectsForm people={complement.people as PersonDataForm<FELCVPivot>[]} setData={setData as React.Dispatch<React.SetStateAction<ReportForm<FELCVComplementForm>>>} reportClass={reportClass} />
            )}
        </>
    )
}