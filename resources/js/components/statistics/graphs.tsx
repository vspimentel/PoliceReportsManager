import { GRAPH_DISTRIBUTIONS, REPORT_TYPES } from "@/lib/constants";
import InputLabel from "../ui/input-label";
import Select from "../ui/select";
import { GraphFilters, GraphsData } from "@/types/modules/statistics/graphs";
import { useStatisticsContext } from "@/lib/hooks/use-statistics-context";
import { useCallback, useEffect } from "react";
import { Icon } from "../ui/icon";
import { XCircle } from "lucide-react";
import { cn, convertToParams } from "@/lib/utils/common";
import ReportsGraph from "./reports-graph";
import NaturesGraph from "./nature-graph";
import { useQuery } from "@tanstack/react-query";
import { ReportsCount } from "@/types/modules/statistics/counts";
import { getGraphStatistics, getGraphStatisticsFilters } from "@/lib/utils/api";

const Graphs = ({ graph, counts, filters }: { graph: GraphsData, filters: GraphFilters, counts: ReportsCount[] }) => {

    const { filters: allFilters, setFilters } = useStatisticsContext();

    const otherGraphs = allFilters.graphs?.filter(graph => graph.distribution === filters.distribution) || [];
    const index = otherGraphs.findIndex(g => g.id === filters.id) ?? 0;

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters((data) => ({
            ...data,
            graphs: data.graphs?.map(graph => graph.id === filters.id ? { ...graph, [name]: value } : graph)
        }));
    }, [setFilters, filters.id]);

    const handleDelete = useCallback(() => {
        if (allFilters.graphs?.length === 1) return;
        setFilters((data) => ({
            ...data,
            graphs: data.graphs?.filter(graph => graph.id !== filters.id)
        }));
    }, [setFilters, allFilters.graphs, filters.id]);

    const { data: ranges, isLoading: rangesLoading } = useQuery({
        queryKey: ['ranges', filters.distribution, filters.reports.year, filters.type],
        queryFn: async () => {
            const params = new URLSearchParams();
            params.append('distribution', filters.distribution);
            if (filters.distribution === 'monthly' || filters.distribution === 'daily')
                params.append('year', filters.reports.year?.toString() || '');
            if (filters.type !== 'all') params.append('type', filters.type);
            return getGraphStatisticsFilters(params)
        },
        enabled: !!filters.distribution && !!filters.type,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });

    // const { data: fetchedGraph, isLoading: graphLoading } = useQuery({
    //     queryKey: ['graphs', filters],
    //     queryFn: async () => {
    //         let params = new URLSearchParams();
    //         params = convertToParams(params, filters, 'graph');
    //         return getGraphStatistics(params)
    //     },
    //     enabled: !!filters,
    //     staleTime: Infinity,
    //     refetchOnWindowFocus: false,
    //     refetchOnMount: false,
    // });

    // console.log(fetchedGraph);

    useEffect(() => {
        if (!ranges) return;

        setFilters((data) => ({
            ...data,
            graphs: data.graphs?.map(graph => graph.id === filters.id ? {
                ...graph,
                reports: {
                    ...graph.reports,
                    year: graph.reports.year || (ranges.reports?.years ? ranges.reports.years[0] : ''),
                    month: graph.reports.month || (ranges.reports?.months ? ranges.reports.months[0] : ''),
                },
                natures: {
                    ...graph.natures,
                    month: graph.natures.month || (ranges.natures?.months ? ranges.natures.months[0] : ''),
                },
            } : graph)
        }));
    }, [ranges]);

    return (
        <div className="w-full flex gap-3 p-3 flex-col border-b last:border-b-0">
            <div className="w-full flex justify-between">
                <div className="font-inria text-xl flex gap-1 items-center">
                    <Icon
                        iconNode={XCircle}
                        className={cn("h-5 w-5 cursor-pointer select-none", allFilters.graphs?.length === 1 ? "pointer-events-none opacity-40" : " hover:text-red-500")}
                        onClick={handleDelete}
                    />
                    <div>Gráfico {GRAPH_DISTRIBUTIONS[filters.distribution].label} #{index + 1}</div>
                </div>
                <div className="flex gap-3">
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="distribution">Distribución:</InputLabel.Label>
                        <Select name="distribution" value={filters.distribution} onChange={handleChange}>
                            {Object.entries(GRAPH_DISTRIBUTIONS).map(([key, value]) => (
                                <Select.Option key={key} value={key}>{value.label}</Select.Option>
                            ))}
                        </Select>
                    </InputLabel>
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="type">Tipo de denuncia:</InputLabel.Label>
                        <Select name="type" value={filters.type} onChange={handleChange}>
                            <Select.Option key="all" value="all">Todos</Select.Option>
                            {Object.entries(REPORT_TYPES).map(([key, value]) => {
                                if (!counts.some(count => count.report_class === key)) return null;
                                return (<Select.Option key={key} value={key}>{value.plural}</Select.Option>)
                            })}
                        </Select>
                    </InputLabel>
                </div>
            </div>
            <div className="w-full flex gap-3">
                <ReportsGraph graph={graph.reports} filters={filters} ranges={ranges} isLoading={rangesLoading} />
                <NaturesGraph graph={graph.natures} filters={filters} ranges={ranges} isLoading={rangesLoading} />
            </div>
        </div>
    );
}

export default Graphs;