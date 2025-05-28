import { AnyComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import FELCCSubjectsForm from "./felcc-subjects";
import { FELCCPivot, PersonDataForm } from "@/types/modules/people/people";

export default function SubjectsForm({ complement, setData, reportClass }: { complement: AnyComplementForm, setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string }) {
    return (
        <>
            {reportClass === 'felcc_report' && (
                <FELCCSubjectsForm people={complement.people as PersonDataForm<FELCCPivot>[]} setData={setData} reportClass={reportClass} />
            )}
        </>
    )
}