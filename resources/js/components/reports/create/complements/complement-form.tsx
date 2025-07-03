import { AnyComplementForm, FELCCComplementForm, FELCVComplementForm } from "@/types/modules/reports/complements";
import ComplementFELCCForm from "./complement-felcc-form";
import { ReportForm } from "@/types/modules/reports/reports";
import ComplementFELCVForm from "./complement-felcv-form";

export default function ComplementForm({ complement, setData, reportClass }: { complement: AnyComplementForm, setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string }) {
    return (
        <>
            {reportClass === 'felcc' && (
                <ComplementFELCCForm complement={complement as FELCCComplementForm} setData={setData as React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>>} />
            )}

            {reportClass === 'felcv' && (
                <ComplementFELCVForm complement={complement as FELCVComplementForm} setData={setData as React.Dispatch<React.SetStateAction<ReportForm<FELCVComplementForm>>>} />
            )}
        </>
    );
}