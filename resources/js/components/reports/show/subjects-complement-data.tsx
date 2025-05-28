import { AnyComplement } from "@/types/modules/reports/complements";
import { Report } from "@/types/modules/reports/reports";
import SubjectsData from "./subjects/subjects-data";
import ComplementData from "./complements/complement-data";

export default function SubjectsComplementData({ report }: { report: Report<AnyComplement> }) {
    return (
        <>
            <ComplementData report={report} />
            <SubjectsData report={report} />
        </>
    )
}