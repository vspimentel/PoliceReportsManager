import { useGraphContext } from '@/lib/hooks/use-graph-context';
import { useStatisticsContext } from '@/lib/hooks/use-statistics-context';
import { getDaysInMonth, transparentize } from '@/lib/utils/common';
import { MONTHS, PALLETTE } from '@/lib/utils/constants';
import { StatisticsFilters } from '@/types/modules/statistics/general';
import { FilterRanges, GraphFilters, GraphsData } from '@/types/modules/statistics/graphs';
import { ArcElement, Chart, ChartDataset, Legend, Tooltip } from 'chart.js';
import { useCallback, useMemo, useRef } from 'react';
import { Doughnut, getElementAtEvent } from 'react-chartjs-2';
import InputLabel from '../../ui/input-label';
import Select from '../../ui/select';

Chart.register(ArcElement, Tooltip, Legend);

const NaturesGraph = ({
    graphs,
    filters,
    ranges,
    isLoading,
    isMain,
}: {
    graphs?: GraphsData;
    filters: GraphFilters;
    ranges?: FilterRanges;
    isLoading: boolean;
    isMain: boolean;
}) => {
    const graph = isLoading || !graphs ? null : graphs.natures;

    const { setFilters } = useStatisticsContext();
    const { setFilterChanged } = useGraphContext();

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
            const { name, value } = e.target;
            if (isMain) {
                setFilters((data) => ({
                    ...data,
                    graph: {
                        ...data.graph,
                        natures: {
                            ...data.graph.natures,
                            [name]: value,
                        },
                    },
                }));
            } else {
                setFilters((data) => ({
                    ...data,
                    graphs: data.graphs.map((graph) =>
                        graph.id === filters.id
                            ? {
                                  ...graph,
                                  natures: { ...graph.natures, [name]: value },
                              }
                            : graph,
                    ),
                }));
            }
            setFilterChanged(true);
        },
        [setFilters],
    );

    const chartRef = useRef(null);

    const handleSectionClick = (event: React.MouseEvent<HTMLCanvasElement, MouseEvent>) => {
        const { current: chart } = chartRef;
        if (!chart) return;

        const element = getElementAtEvent(chart, event);
        const { index } = element[0];
        const nature = data.labels[index];

        if (nature === 'OTROS') return;

        if (isMain) {
            setFilters((data: StatisticsFilters) => ({
                ...data,
                graph: {
                    ...data.graph,
                    reports: {
                        ...data.graph.reports,
                        nature: nature === data.graph.reports.nature ? null : nature,
                    },
                },
            }));
        } else {
            setFilters((data) => ({
                ...data,
                graphs: data.graphs.map((graph) =>
                    graph.id === filters.id
                        ? {
                              ...graph,
                              reports: {
                                  ...graph.reports,
                                  nature: nature === graph.reports.nature ? null : nature,
                              },
                          }
                        : graph,
                ),
            }));
        }
        setFilterChanged(true);
    };

    const labels = useMemo(() => {
        if (!graph || graph.length === 0) return [];
        const set = new Set<string>();
        graph.forEach((item) => {
            set.add(item.label);
        });
        return Array.from(set);
    }, [graph]);

    const data = useMemo(() => {
        if (!graph || graph.length === 0) return { labels: [''], datasets: [{ data: [1] }] };
        let other = 0;
        let filtered = [...labels];
        const values = labels.map((label) => {
            const item = graph.find((g) => g.label === label);
            if (item && item.data < graph.length * 0.1) {
                other += item.data;
                filtered = filtered.filter((f) => f !== label);
                return 0;
            } else {
                return item ? item.data : 0;
            }
        });

        const finalLabels = other > 0 ? [...filtered, 'OTROS'] : filtered;
        const finalValues = other > 0 ? [...values.filter((d) => d !== 0), other] : values;

        const selectedNature = filters.reports.nature;

        return {
            labels: finalLabels,
            datasets: [
                {
                    data: finalValues,
                    backgroundColor:
                        other > 0
                            ? [...filtered.map((_, i) => transparentize(PALLETTE[i % PALLETTE.length])), '#F3F4F6']
                            : labels.map((_, i) => transparentize(PALLETTE[i % PALLETTE.length])),
                    borderColor:
                        other > 0
                            ? [...filtered.map((_, i) => PALLETTE[i % PALLETTE.length]), '#9CA3AF']
                            : labels.map((_, i) => PALLETTE[i % PALLETTE.length]),
                    offset: finalLabels.map((label) => {
                        return selectedNature && label === selectedNature ? 15 : 0;
                    }),
                    borderWidth: finalLabels.map((label) => {
                        return selectedNature && label === selectedNature ? 2 : 1;
                    }),
                },
            ] as ChartDataset<'doughnut', number[]>[],
        };
    }, [graph, labels]);

    const options = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                enabled: Boolean(graph && graph.length > 0),
                callbacks: {
                    label: function (context: any) {
                        const value = context.parsed;
                        return `${value} DENUNCIAS`;
                    },
                },
            },
        },
    };

    return (
        <div className="col-span-3 flex aspect-square flex-col rounded-xs border bg-white">
            {isLoading ? (
                <div className="w-full border-b bg-gray-100 p-3 text-center text-base">Cargando filtros...</div>
            ) : (
                <div className="flex w-full justify-end gap-2 border-b bg-gray-100 p-3">
                    {filters.distribution == 'yearly' && ranges?.natures && (
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="year">Año:</InputLabel.Label>
                                <Select name="year" value={filters.natures.year} onChange={handleChange}>
                                    <Select.Option value="">Todos</Select.Option>
                                    {ranges &&
                                        ranges.natures.years.map((year) => (
                                            <Select.Option key={year} value={year.toString()}>
                                                {year}
                                            </Select.Option>
                                        ))}
                                </Select>
                            </InputLabel>
                        </>
                    )}
                    {filters.distribution == 'monthly' && ranges?.natures && (
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="month">Mes:</InputLabel.Label>
                                <Select name="month" value={filters.natures.month} onChange={handleChange}>
                                    {ranges &&
                                        ranges.natures.months.map((month) => (
                                            <Select.Option key={month} value={month.toString()}>
                                                {MONTHS[month - 1]}
                                            </Select.Option>
                                        ))}
                                </Select>
                            </InputLabel>
                        </>
                    )}
                    {filters.distribution == 'daily' && (
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="sinceDay">Del:</InputLabel.Label>
                                <InputLabel.Field
                                    type="date"
                                    name="sinceDay"
                                    value={filters.natures.sinceDay}
                                    onChange={handleChange}
                                    min={`${filters.reports.year}-${filters.reports.month.toString().padStart(2, '0')}-01`}
                                    max={`${filters.reports.year}-${filters.reports.month.toString().padStart(2, '0')}-${getDaysInMonth(filters.reports.year, filters.reports.month)}`}
                                />
                            </InputLabel>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="untilDay">Al:</InputLabel.Label>
                                <InputLabel.Field
                                    type="date"
                                    name="untilDay"
                                    value={filters.natures?.untilDay}
                                    onChange={handleChange}
                                    min={`${filters.reports.year}-${filters.reports.month.toString().padStart(2, '0')}-01`}
                                    max={`${filters.reports.year}-${filters.reports.month.toString().padStart(2, '0')}-${getDaysInMonth(filters.reports.year, filters.reports.month)}`}
                                />
                            </InputLabel>
                        </>
                    )}
                    {filters.distribution == 'weekly' && (
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="month">Día:</InputLabel.Label>
                                <Select name="weekday" value={filters.natures.weekday} onChange={handleChange}>
                                    <Select.Option value="0">Domingo</Select.Option>
                                    <Select.Option value="1">Lunes</Select.Option>
                                    <Select.Option value="2">Martes</Select.Option>
                                    <Select.Option value="3">Miércoles</Select.Option>
                                    <Select.Option value="4">Jueves</Select.Option>
                                    <Select.Option value="5">Viernes</Select.Option>
                                    <Select.Option value="6">Sábado</Select.Option>
                                </Select>
                            </InputLabel>
                        </>
                    )}
                    {filters.distribution == 'hourly' && (
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="sinceTime">Desde:</InputLabel.Label>
                                <InputLabel.Field type="time" name="sinceTime" value={filters.natures.sinceTime} onChange={handleChange} />
                            </InputLabel>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="untilTime">Hasta:</InputLabel.Label>
                                <InputLabel.Field type="time" name="untilTime" value={filters.natures.untilTime} onChange={handleChange} />
                            </InputLabel>
                        </>
                    )}
                </div>
            )}
            <div className="relative flex h-full w-full items-center justify-center p-3">
                {isLoading ? (
                    <div className="flex h-full w-full items-center justify-center bg-gray-100 text-base">Cargando...</div>
                ) : (
                    <>
                        <div className="absolute top-1/2 left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                            <div className="text-5xl font-semibold">{graph?.reduce((acc, item) => acc + item.data, 0) || 0}</div>
                            <div className="text-2xl">Denuncias</div>
                        </div>
                        <Doughnut data={data} options={options} ref={chartRef} onClick={handleSectionClick} />
                    </>
                )}
            </div>
        </div>
    );
};

export default NaturesGraph;
