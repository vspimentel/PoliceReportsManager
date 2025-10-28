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
        counts: {
            since: filters.counts?.since || '',
            until: filters.counts?.until || '',
        },
        heatmap: {
            types: filters.heatmap?.types || [],
            natures: filters.heatmap?.natures || [],
            sinceDate: filters.heatmap?.sinceDate || '',
            untilDate: filters.heatmap?.untilDate || '',
            sinceTime: filters.heatmap?.sinceTime || '',
            untilTime: filters.heatmap?.untilTime || '',
        },
        graph: {
            id: filters.graph?.id || getId(),
            distribution: filters.graph?.distribution || 'yearly',
            unit: filters.graph?.unit || 'all',
            reports: {
                type: filters.graph?.reports?.type || 'line',
                nature: filters.graph?.reports?.nature || '',
                year: filters.graph?.reports?.year || '',
                month: filters.graph?.reports?.month || '',
                since: filters.graph?.reports?.since || '',
                until: filters.graph?.reports?.until || '',
            },
            natures: {
                year: filters.graph?.natures?.year || '',
                month: filters.graph?.natures?.month || '',
                weekday: filters.graph?.natures?.weekday || '',
                sinceDay: filters.graph?.natures?.sinceDay || '',
                untilDay: filters.graph?.natures?.untilDay || '',
                sinceTime: filters.graph?.natures?.sinceTime || '',
                untilTime: filters.graph?.natures?.untilTime || '',
            },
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
