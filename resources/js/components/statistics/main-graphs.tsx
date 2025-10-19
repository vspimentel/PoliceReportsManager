import { GRAPH_DISTRIBUTIONS, REPORT_TYPES } from "@/lib/constants";
import InputLabel from "../ui/input-label";
import Select from "../ui/select";
import { useStatisticsContext } from "@/lib/hooks/use-statistics-context";
import { useCallback, useEffect } from "react";
import { convertToParams } from "@/lib/utils/common";
import ReportsGraph from "./reports-graph";
import NaturesGraph from "./nature-graph";
import { useQuery } from "@tanstack/react-query";
import { ReportsCount } from "@/types/modules/statistics/counts";
import { getGraphStatistics, getGraphStatisticsFilters } from "@/lib/utils/api";
import { GraphsData } from "@/types/modules/statistics/graphs";

const MainGraphs = ({ counts }: { counts: ReportsCount[] }) => {

    const { filters, setFilters } = useStatisticsContext();

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters((data) => ({
            ...data,
            graph: {
                ...data.graph,
                [name]: value,
            },
        }));
    }, [setFilters]);

    const { data: ranges, isLoading: rangesLoading } = useQuery({
        queryKey: ['ranges', filters.graph?.distribution, filters.graph?.reports?.year, filters.graph?.type],
        queryFn: async () => {
            const params = new URLSearchParams();
            params.append('distribution', filters.graph?.distribution || '');
            if (filters.graph?.distribution === 'monthly' || filters.graph?.distribution === 'daily')
                params.append('year', filters.graph?.reports?.year?.toString() || '');
            if (filters.graph?.type !== 'all') params.append('type', filters.graph?.type || '');
            return getGraphStatisticsFilters(params)
        },
        enabled: !!filters.graph?.distribution && !!filters.graph?.type,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });

    const { data: graphs, isLoading: graphLoading } = useQuery<GraphsData>({
        queryKey: ['graphs', filters],
        queryFn: async () => {
            let params = new URLSearchParams();
            params = convertToParams(params, filters, 'graph');
            return getGraphStatistics(params)
        },
        enabled: !!filters,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });

    useEffect(() => {
        if (!ranges) return;

        setFilters((data) => ({
            ...data,
            graph: {
                ...data.graph,
                reports: {
                    ...data.graph?.reports,
                    year: data.graph?.reports?.year || (ranges.reports?.years ? ranges.reports.years[0] : ''),
                    month: data.graph?.reports?.month || (ranges.reports?.months ? ranges.reports.months[0] : ''),
                },
                natures: {
                    ...data.graph?.natures,
                    month: data.graph?.natures?.month || (ranges.natures?.months ? ranges.natures.months[0] : ''),
                },
            }
        }));
    }, [ranges]);

    return (
        <div className="w-full flex gap-3 p-3 flex-col border-b last:border-b-0">
            <div className="w-full flex justify-between">
                <div className="font-inria text-xl">Gráfico {GRAPH_DISTRIBUTIONS[filters.graph?.distribution || 'yearly'].label} #1</div>
                <div className="flex gap-3">
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="distribution">Distribución:</InputLabel.Label>
                        <Select name="distribution" value={filters.graph?.distribution} onChange={handleChange}>
                            {Object.entries(GRAPH_DISTRIBUTIONS).map(([key, value]) => (
                                <Select.Option key={key} value={key}>{value.label}</Select.Option>
                            ))}
                        </Select>
                    </InputLabel>
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="type">Tipo de denuncia:</InputLabel.Label>
                        <Select name="type" value={filters.graph?.type} onChange={handleChange}>
                            <Select.Option key="all" value="all">Todos</Select.Option>
                            {Object.entries(REPORT_TYPES).map(([key, value]) => {
                                if (!counts.some(count => count.report_class === key)) return null;
                                return (<Select.Option key={key} value={key}>{value.plural}</Select.Option>)
                            })}
                        </Select>
                    </InputLabel>
                </div>
            </div>
            {filters.graph &&
                <div className="w-full flex gap-3">
                    <ReportsGraph graphs={graphs!} filters={filters.graph} ranges={ranges} isLoading={rangesLoading || graphLoading} isMain={true} />
                    <NaturesGraph graphs={graphs!} filters={filters.graph} ranges={ranges} isLoading={rangesLoading || graphLoading} isMain={true} />
                </div>
            }
        </div>
    );
}

export default MainGraphs;