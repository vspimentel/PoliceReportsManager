import { GraphContextProvider } from '@/lib/contexts/graph-context';
import { useStatisticsContext } from '@/lib/hooks/use-statistics-context';
import { getGraphStatisticsFilters } from '@/lib/utils/api';
import { GRAPH_DISTRIBUTIONS, REPORT_TYPES } from '@/lib/utils/constants';
import { ReportsCount } from '@/types/modules/statistics/counts';
import { FilterRanges, GraphsData } from '@/types/modules/statistics/graphs';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import InputLabel from '../../ui/input-label';
import Select from '../../ui/select';
import NaturesGraph from '../natures/nature-graph';
import ReportsGraph from '../reports/reports-graph';

const MainGraphs = ({ counts, graph }: { counts: ReportsCount[]; graph: GraphsData }) => {
    const { filters, setFilters, action, processing } = useStatisticsContext();

    const [filterChanged, setFilterChanged] = useState<boolean>(false);

    useEffect(() => {
        if (!filterChanged) return;
        action(route('statistics.index'), {
            only: ['graph', 'filters'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
        setFilterChanged(false);
    }, [filters.graph, filterChanged]);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
            const { name, value } = e.target;
            setFilters((data) => ({
                ...data,
                graph: {
                    ...data.graph,
                    [name]: value,
                },
            }));
        },
        [setFilters],
    );

    const { data: ranges, isLoading: rangesLoading } = useQuery<FilterRanges>({
        queryKey: ['ranges', filters.graph.distribution, filters.graph.reports.year, filters.graph.unit],
        queryFn: async () => {
            const params = new URLSearchParams();
            params.append('distribution', filters.graph.distribution || '');
            if (filters.graph.distribution === 'monthly' || filters.graph.distribution === 'daily')
                params.append('year', filters.graph.reports.year.toString() || '');
            if (filters.graph.unit !== 'all') params.append('unit', filters.graph.unit || '');
            return getGraphStatisticsFilters(params);
        },
        enabled: !!filters.graph.distribution && !!filters.graph.unit,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });

    const [prevDistribution, setPrevDistribution] = useState<string>(filters.graph?.distribution as string);

    useEffect(() => {
        if (!ranges) return;
        setFilters((data) => {
            const newYear =
                data.graph.distribution !== prevDistribution ? (ranges.reports?.years ? ranges.reports.years[0] : '') : data.graph.reports.year || '';
            setPrevDistribution(data.graph.distribution || '');
            return {
                ...data,
                graph: {
                    ...data.graph,
                    reports: {
                        ...data.graph.reports,
                        year: newYear,
                        month: ranges.reports?.months ? ranges.reports.months[0] : '',
                    },
                    natures: {
                        ...data.graph.natures,
                        month: ranges.natures?.months ? ranges.natures.months[0] : '',
                    },
                },
            };
        });
        setFilterChanged(true);
    }, [ranges]);

    return (
        <div className="flex w-full flex-col gap-3 border-b p-3 last:border-b-0">
            <div className="flex w-full justify-between">
                <div className="font-inria text-xl">Gráfico {GRAPH_DISTRIBUTIONS[filters.graph.distribution || 'yearly'].label} #1</div>
                <div className="flex gap-3">
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="distribution">Distribución:</InputLabel.Label>
                        <Select name="distribution" value={filters.graph.distribution} onChange={handleChange}>
                            {Object.entries(GRAPH_DISTRIBUTIONS).map(([key, value]) => (
                                <Select.Option key={key} value={key}>
                                    {value.label}
                                </Select.Option>
                            ))}
                        </Select>
                    </InputLabel>
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="unit">Tipo de denuncia:</InputLabel.Label>
                        <Select name="unit" value={filters.graph.unit} onChange={handleChange}>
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
            {filters.graph && (
                <GraphContextProvider filterChanged={filterChanged} setFilterChanged={setFilterChanged}>
                    <div className="grid w-full grid-cols-8 gap-3">
                        <ReportsGraph graphs={graph!} filters={filters.graph} ranges={ranges} isLoading={rangesLoading || processing} isMain={true} />
                        <NaturesGraph graphs={graph!} filters={filters.graph} ranges={ranges} isLoading={rangesLoading || processing} isMain={true} />
                    </div>
                </GraphContextProvider>
            )}
        </div>
    );
};

export default MainGraphs;
