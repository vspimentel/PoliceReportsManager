import { StatisticsFilters } from "@/types/modules/statistics/general"
import { VisitOptions } from "@inertiajs/core"
import { SetDataAction, useForm } from "@inertiajs/react";
import { createContext, ReactNode } from "react";
import { v4 as getId } from 'uuid';

export type StatisticsContextType = {
    filters: StatisticsFilters,
    setFilters: SetDataAction<StatisticsFilters>,
    action: (url: string, options?: Omit<VisitOptions, 'data'>) => void,
    processing: boolean,
}

export const StatisticsContext = createContext<StatisticsContextType | undefined>(undefined);

export const StatisticsContextProvider = ({ children, filters }: { children: ReactNode, filters: StatisticsFilters }) => {

    const { data, setData, get, processing } = useForm({
        counts: filters?.counts || {
            since: '',
            until: '',
        },
        heatmap: filters?.heatmap || {
            types: [],
            natures: [],
            sinceDate: '',
            untilDate: '',
            sinceTime: '',
            untilTime: '',
        },
        graph: {
            id: getId(),
            distribution: 'yearly',
            type: 'all',
            reports: {
                type: 'line',
            },
            natures: {},
        },
        graphs: [],
    } as StatisticsFilters);

    return (
        <StatisticsContext.Provider
            value={{
                filters: data,
                setFilters: setData,
                action: get,
                processing,
            }}
        >
            {children}
        </StatisticsContext.Provider>
    );
};
