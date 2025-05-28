import { AnyComplementForm, FELCCComplementForm } from "@/types/modules/reports/complements";
import ComplementFELCCForm from "./complement-felcc-form";
import { ReportForm } from "@/types/modules/reports/reports";

export default function ComplementForm({ complement, setData, reportClass }: { complement: AnyComplementForm, setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string }) {
    return (
        <>
            {reportClass === 'felcc_report' && (
                <ComplementFELCCForm complement={complement as FELCCComplementForm} setData={setData as React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>>} />
            )}
        </>
    );
}