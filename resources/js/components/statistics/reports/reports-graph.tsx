import { useGraphContext } from '@/lib/hooks/use-graph-context';
import { useGraphsContext } from '@/lib/hooks/use-graphs-context';
import { useStatisticsContext } from '@/lib/hooks/use-statistics-context';
import { getDaysInMonth } from '@/lib/utils/common';
import { MONTHS, REPORT_TYPES, WEEKDAYS } from '@/lib/utils/constants';
import { FilterRanges, GraphFilters, GraphsData } from '@/types/modules/statistics/graphs';
import { BarElement, CategoryScale, Chart, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { useCallback, useEffect, useMemo } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import Button from '../../ui/button';
import InputLabel from '../../ui/input-label';
import Select from '../../ui/select';
import ToggleButton from '../../ui/toggle-button';

Chart.register(CategoryScale, BarElement, LinearScale, PointElement, LineElement, Tooltip, Legend);

const ReportsGraph = ({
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
    const graph = isLoading || !graphs ? null : graphs.reports;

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
                        reports: {
                            ...data.graph.reports,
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
                                  reports: { ...graph.reports, [name]: value },
                              }
                            : graph,
                    ),
                }));
            }
            if (name != 'year') setFilterChanged(true);
        },
        [setFilters],
    );

    const handleUnselectNature = useCallback(() => {
        if (isMain) {
            setFilters((data) => ({
                ...data,
                graph: {
                    ...data.graph,
                    reports: {
                        ...data.graph.reports,
                        nature: '',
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
                              reports: { ...graph.reports, nature: '' },
                          }
                        : graph,
                ),
            }));
        }
        setFilterChanged(true);
    }, [setFilters]);

    const { scaleLimits, setScaleLimits } = useGraphsContext();

    useEffect(() => {
        setScaleLimits((data) => data.filter((item) => item.distribution !== filters.distribution));
        return () => setScaleLimits((data) => data.filter((item) => item.distribution !== filters.distribution));
    }, [filters]);

    const updatePlugin = {
        id: 'onUpdate',
        afterLayout: (chart: any) => {
            if (!chart) return;

            const scale = chart.scales?.y;

            if (!scale || !filters.id) return;

            const max = scale.max;

            setScaleLimits((data) => {
                const existing = data.find((item) => item.id === filters.id);
                if (existing && existing.max === max && existing.distribution === filters.distribution) return data;
                else if (existing)
                    return data.map((item) => (item.id === filters.id ? { ...item, max, distribution: filters.distribution as string } : item));
                else return [...data, { id: filters.id as string, max, distribution: filters.distribution as string }];
            });
        },
    };

    const options = useMemo(() => {
        const calculated = !!scaleLimits.find((item) => item.id === filters.id);
        const other = scaleLimits.filter((item) => item.distribution === filters.distribution);
        let limit = calculated ? Math.max(...other.map((item) => item.max)) : undefined;
        limit = limit == Infinity || limit == -Infinity ? undefined : limit;

        return {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom' as const,
                },
            },
            scales: {
                y: {
                    min: 0,
                    suggestedMax: limit,
                    ticks: {
                        beginAtZero: true,
                        precision: 0,
                    },
                },
            },
        };
    }, [scaleLimits]);

    const units = useMemo(() => {
        if (!graph || graph.length === 0) return [];
        const set = new Set<string>();
        graph.forEach((item) => set.add(item.unit));
        return Array.from(set);
    }, [graph]);

    const labels = useMemo(() => {
        if (!graph || graph.length === 0) return [];
        if (filters.distribution === 'yearly' && ranges?.natures) {
            const max = ranges.natures.years?.[0];
            const min = ranges.natures.years?.[ranges.natures.years.length - 1];
            if (!min || !max) return [];
            const years = [];
            for (let year = min; year <= max; year++) {
                years.push(year.toString());
            }
            return years;
        }
        if (filters.distribution === 'monthly' && ranges?.natures) {
            const max = ranges.natures.months?.[0];
            if (!max) return [];
            const months = [];
            for (let month = 1; month <= max; month++) {
                months.push(MONTHS[month - 1]);
            }
            return months;
        }
        if (filters.distribution === 'weekly') {
            return WEEKDAYS;
        }
        if (filters.distribution === 'daily') {
            const year = filters.reports?.year;
            const month = filters.reports?.month;
            if (!year || !month) return [];
            const days = [];
            for (let day = 1; day <= getDaysInMonth(year as number, month as number); day++) {
                days.push(day.toString());
            }
            return days;
        }
        if (filters.distribution === 'hourly') {
            const hours = [];
            for (let hour = 0; hour < 24; hour++) {
                hours.push(hour.toString());
            }
            return hours;
        }
        return [];
    }, [graph, ranges, filters]);

    const datasets = useMemo(() => {
        if (!graph || graph.length === 0) return [];
        return units.reduce(
            (acc, unit) => {
                const raw = graph.filter((item) => item.unit === unit).map((item) => ({ data: item.data, label: item.label }));
                let data;
                if (filters.distribution === 'yearly') {
                    data = labels.map((label) => {
                        const item = raw.find((r) => r.label === label);
                        return item ? item.data : 0;
                    });
                }
                if (filters.distribution === 'monthly') {
                    data = labels.map((label) => {
                        const month = MONTHS.indexOf(label) + 1;
                        const item = raw.find((r) => r.label === month.toString());
                        return item ? item.data : 0;
                    });
                }
                if (filters.distribution === 'weekly') {
                    data = labels.map((label) => {
                        const weekday = WEEKDAYS.indexOf(label);
                        const item = raw.find((r) => r.label === weekday.toString());
                        return item ? item.data : 0;
                    });
                }
                if (filters.distribution === 'daily') {
                    data = labels.map((label) => {
                        const item = raw.find((r) => r.label === label);
                        return item ? item.data : 0;
                    });
                }
                if (filters.distribution === 'hourly') {
                    data = labels.map((label) => {
                        const item = raw.find((r) => r.label === label);
                        return item ? item.data : 0;
                    });
                }
                acc.push({
                    backgroundColor: REPORT_TYPES[unit].soft,
                    borderColor: REPORT_TYPES[unit].color,
                    label: filters.reports.nature ? filters.reports.nature : REPORT_TYPES[unit].plural.toUpperCase(),
                    data: data || [],
                });
                return acc;
            },
            [] as { label: string; data: number[]; backgroundColor: string; borderColor: string }[],
        );
    }, [graph, ranges, filters, labels, units]);

    return (
        <div className="col-span-5 flex flex-col rounded-xs border bg-white">
            {isLoading ? (
                <div className="w-full border-b bg-gray-100 p-3 text-center text-base">Cargando filtros...</div>
            ) : (
                <div className="flex w-full justify-between border-b bg-gray-100 p-3">
                    <div className="flex gap-2">
                        <ToggleButton defaultSelected={filters.reports.type} onChange={handleChange} type="FILTER" name="type" className="w-fit">
                            <ToggleButton.Option text="Lineal" value="line" />
                            <ToggleButton.Option text="Barras" value="bar" />
                        </ToggleButton>
                        {filters.reports?.nature && (
                            <Button
                                onClick={() => {
                                    handleUnselectNature();
                                }}
                                className="border-primary-700 text-primary-700 border bg-white px-2 py-0"
                            >
                                Desmarcar naturaleza
                            </Button>
                        )}
                    </div>
                    <div className="flex gap-2">
                        {filters.distribution == 'monthly' && ranges?.reports && (
                            <>
                                <InputLabel horizontal={true}>
                                    <InputLabel.Label htmlFor="year">Año:</InputLabel.Label>
                                    <Select name="year" value={filters.reports.year} onChange={handleChange}>
                                        {ranges &&
                                            ranges.reports.years.map((year) => (
                                                <Select.Option key={year} value={year.toString()}>
                                                    {year}
                                                </Select.Option>
                                            ))}
                                    </Select>
                                </InputLabel>
                            </>
                        )}
                        {filters.distribution == 'daily' && ranges?.reports && (
                            <>
                                <InputLabel horizontal={true}>
                                    <InputLabel.Label htmlFor="year">Año:</InputLabel.Label>
                                    <Select name="year" value={filters.reports.year} onChange={handleChange}>
                                        {ranges &&
                                            ranges.reports.years.map((year) => (
                                                <Select.Option key={year} value={year.toString()}>
                                                    {year}
                                                </Select.Option>
                                            ))}
                                    </Select>
                                </InputLabel>
                                <InputLabel horizontal={true}>
                                    <InputLabel.Label htmlFor="month">Mes:</InputLabel.Label>
                                    <Select name="month" value={filters.reports.month} onChange={handleChange}>
                                        {ranges &&
                                            ranges.reports.months.map((month) => (
                                                <Select.Option key={month} value={month.toString()}>
                                                    {MONTHS[month - 1]}
                                                </Select.Option>
                                            ))}
                                    </Select>
                                </InputLabel>
                            </>
                        )}
                        {(filters.distribution == 'weekly' || filters.distribution == 'hourly') && (
                            <>
                                <InputLabel horizontal={true}>
                                    <InputLabel.Label htmlFor="year">Del:</InputLabel.Label>
                                    <InputLabel.Field type="date" name="since" value={filters.reports.since} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel horizontal={true}>
                                    <InputLabel.Label htmlFor="month">Al:</InputLabel.Label>
                                    <InputLabel.Field type="date" name="until" value={filters.reports.until} onChange={handleChange} />
                                </InputLabel>
                            </>
                        )}
                    </div>
                </div>
            )}
            <div className="relative flex h-full w-full items-center justify-center p-3">
                {isLoading ? (
                    <div className="flex h-full w-full items-center justify-center bg-gray-100 text-base">Cargando...</div>
                ) : filters.reports.type === 'line' ? (
                    <Line options={options} data={{ labels, datasets }} plugins={[updatePlugin]} />
                ) : (
                    <Bar options={options} data={{ labels, datasets }} plugins={[updatePlugin]} />
                )}
            </div>
        </div>
    );
};

export default ReportsGraph;
