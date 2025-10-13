import { useContext } from "react";
import { StatisticsContext, StatisticsContextType } from "../contexts/statistics-context";

export const useStatisticsContext = (): StatisticsContextType => {
    const context = useContext(StatisticsContext);

    if (!context) {
        throw new Error('The element must be used within the StatisticsContextProvider');
    }

    return context;
};
