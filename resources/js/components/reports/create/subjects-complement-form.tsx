import { AnyComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import ComplementForm from "./complements/complement-form";
import SubjectsForm from "./subjects/subjects-form";

export default function SubjectsComplementForm({ complement, setData, reportClass }: { complement: AnyComplementForm, setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string }) {
    return (
        <>
            <ComplementForm complement={complement} setData={setData} reportClass={reportClass} />
            <SubjectsForm complement={complement} setData={setData} reportClass={reportClass} />
        </>
    );
}