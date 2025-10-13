import { useContext } from "react";
import { ReportContext, ReportContextType } from "../contexts/report-context";

export const useReportContext = (): ReportContextType => {
    const context = useContext(ReportContext);

    if (!context) {
        throw new Error('The element must be used within the ReportContextProvider');
    }

    return context;
};
