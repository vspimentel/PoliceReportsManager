import Icon from '@/components/ui/icon';
import { GraphContextProvider } from '@/lib/contexts/graph-context';
import { useStatisticsContext } from '@/lib/hooks/use-statistics-context';
import { getGraphStatistics, getGraphStatisticsFilters } from '@/lib/utils/api';
import { cn, convertToParams } from '@/lib/utils/common';
import { GRAPH_DISTRIBUTIONS, REPORT_TYPES } from '@/lib/utils/constants';
import { ReportsCount } from '@/types/modules/statistics/counts';
import { FilterRanges, GraphFilters, GraphsData } from '@/types/modules/statistics/graphs';
import { useQuery } from '@tanstack/react-query';
import { XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import InputLabel from '../../ui/input-label';
import Select from '../../ui/select';
import NaturesGraph from '../natures/nature-graph';
import ReportsGraph from '../reports/reports-graph';

const ComparisonGraphs = ({ counts, filters }: { filters: GraphFilters; counts: ReportsCount[] }) => {
    const { filters: allFilters, setFilters } = useStatisticsContext();

    const [filterChanged, setFilterChanged] = useState(false);

    const others = allFilters.graphs.filter((graph) => graph.distribution === filters.distribution) || [];
    const index = others.findIndex((g) => g.id === filters.id) + (allFilters.graph.distribution === filters.distribution ? 1 : 0);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
            const { name, value } = e.target;
            setFilters((data) => ({
                ...data,
                graphs: data.graphs?.map((graph) =>
                    graph.id === filters.id
                        ? {
                              ...graph,
                              [name]: value,
                          }
                        : graph,
                ),
            }));
        },
        [setFilters, filters.id],
    );

    const handleDelete = useCallback(() => {
        setFilters((data) => ({
            ...data,
            graphs: data.graphs.filter((graph) => graph.id !== filters.id),
        }));
    }, [setFilters, allFilters.graphs, filters.id]);

    const { data: graph, isLoading: graphLoading } = useQuery<GraphsData>({
        queryKey: ['graphs', filters],
        queryFn: async () => {
            let params = new URLSearchParams();
            params = convertToParams(params, filters, 'graph');
            return getGraphStatistics(params);
        },
        enabled: !!filters && filterChanged,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        placeholderData: (prev) => prev,
    });

    const { data: ranges, isLoading: rangesLoading } = useQuery<FilterRanges>({
        queryKey: ['ranges', filters.distribution, filters.reports.year, filters.unit],
        queryFn: async () => {
            const params = new URLSearchParams();
            params.append('distribution', filters.distribution || '');
            if (filters.distribution === 'monthly' || filters.distribution === 'daily') params.append('year', filters.reports.year.toString() || '');
            if (filters.unit !== 'all') params.append('unit', filters.unit || '');
            return getGraphStatisticsFilters(params);
        },
        enabled: !!filters.distribution && !!filters.unit,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });

    useEffect(() => {
        if (graph) setFilterChanged(false);
    }, [graph, filterChanged]);

    const [prevDistribution, setPrevDistribution] = useState<string>(filters.distribution as string);

    useEffect(() => {
        if (!ranges) return;
        setFilters((data) => {
            const newYear =
                filters.distribution !== prevDistribution ? (ranges.reports?.years ? ranges.reports.years[0] : '') : filters.reports.year || '';
            setPrevDistribution(filters.distribution || '');
            return {
                ...data,
                graphs: data.graphs?.map((graph) =>
                    graph.id === filters.id
                        ? {
                              ...graph,
                              reports: {
                                  ...graph.reports,
                                  year: newYear,
                                  month: ranges.reports?.months ? ranges.reports.months[0] : '',
                              },
                              natures: {
                                  ...graph.natures,
                                  month: ranges.natures?.months ? ranges.natures.months[0] : '',
                              },
                          }
                        : graph,
                ),
            };
        });
        setFilterChanged(true);
    }, [ranges]);

    return (
        <div className="flex w-full flex-col gap-3 border-b p-3 last:border-b-0">
            <div className="flex w-full justify-between">
                <div className="font-inria flex items-center gap-1 text-xl">
                    <Icon iconNode={XCircle} className={cn('h-5 w-5 cursor-pointer select-none hover:text-red-500')} onClick={handleDelete} />
                    <div>
                        Gráfico {GRAPH_DISTRIBUTIONS[filters.distribution ?? 'yearly'].label} #{index + 1}
                    </div>
                </div>
                <div className="flex gap-3">
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="distribution">Distribución:</InputLabel.Label>
                        <Select name="distribution" value={filters.distribution} onChange={handleChange}>
                            {Object.entries(GRAPH_DISTRIBUTIONS).map(([key, value]) => (
                                <Select.Option key={key} value={key}>
                                    {value.label}
                                </Select.Option>
                            ))}
                        </Select>
                    </InputLabel>
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="unit">Tipo de denuncia:</InputLabel.Label>
                        <Select name="unit" value={filters.unit} onChange={handleChange}>
                            <Select.Option key="all" value="all">
                                Todos
                            </Select.Option>
                            {Object.entries(REPORT_TYPES).map(([key, value]) => {
                                if (!counts.some((count) => count.report_unit === key)) return null;
                                return (
                                    <Select.Option key={key} value={key}>
                                        {value.plural}
                                    </Select.Option>
                                );
                            })}
                        </Select>
                    </InputLabel>
                </div>
            </div>
            {filters && (
                <GraphContextProvider filterChanged={filterChanged} setFilterChanged={setFilterChanged}>
                    <div className="grid w-full grid-cols-8 gap-3">
                        <ReportsGraph graphs={graph} filters={filters} ranges={ranges} isLoading={rangesLoading || graphLoading} isMain={false} />
                        <NaturesGraph graphs={graph} filters={filters} ranges={ranges} isLoading={rangesLoading || graphLoading} isMain={false} />
                    </div>
                </GraphContextProvider>
            )}
        </div>
    );
};

export default ComparisonGraphs;
