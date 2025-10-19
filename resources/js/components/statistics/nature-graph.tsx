import { FilterRanges, GraphFilters, GraphsData } from "@/types/modules/statistics/graphs";
import InputLabel from "../ui/input-label";
import Select from "../ui/select";
import { useStatisticsContext } from "@/lib/hooks/use-statistics-context";
import { useCallback } from "react";
import { MONTHS } from "@/lib/constants";

const NaturesGraph = ({ graphs, filters, ranges, isLoading, isMain }: { graphs: GraphsData, filters: GraphFilters, ranges: FilterRanges, isLoading: boolean, isMain: boolean }) => {

    const { setFilters } = useStatisticsContext();

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (isMain) {
            setFilters((data) => ({
                ...data,
                graph: {
                    ...data.graph,
                    natures: {
                        ...data.graph?.natures,
                        [name]: value,
                    },
                },
            }));
        } else {
            setFilters((data) => ({
                ...data,
                graphs: data.graphs?.map(graph => graph.id === filters.id ? {
                    ...graph,
                    reports: { ...graph.reports, [name]: value }
                } : graph)
            }));
        }
    }, [setFilters]);

    return (
        <div className="w-3/8 aspect-square flex flex-col border rounded-xs bg-white">
            {isLoading
                ? <div className="w-full p-3 text-center border-b bg-gray-100 text-base">
                    Cargando filtros...
                </div>
                : <div className="w-full p-3 gap-2 flex justify-end border-b bg-gray-100">
                    {filters.distribution == 'yearly' &&
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="year">Año:</InputLabel.Label>
                                <Select name="year" value={filters.natures?.year} onChange={handleChange}>
                                    <Select.Option value="">Todos</Select.Option>
                                    {ranges && ranges.natures.years?.map(year => (
                                        <Select.Option key={year} value={year.toString()}>{year}</Select.Option>
                                    ))}
                                </Select>
                            </InputLabel>
                        </>
                    }
                    {filters.distribution == 'monthly' &&
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="month">Mes:</InputLabel.Label>
                                <Select name="month" value={filters.natures?.month} onChange={handleChange}>
                                    {ranges && ranges.natures.months?.map(month => (
                                        <Select.Option key={month} value={month.toString()}>{MONTHS[month - 1]}</Select.Option>
                                    ))}
                                </Select>
                            </InputLabel>
                        </>
                    }
                    {filters.distribution == 'daily' &&
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="sinceDay">Del:</InputLabel.Label>
                                <InputLabel.Field
                                    type="date"
                                    name="sinceDay"
                                    value={filters.natures?.sinceDay}
                                    onChange={handleChange}
                                    min={`${filters.reports?.year}-${filters.reports?.month?.toString().padStart(2, '0')}-01`}
                                    max={`${filters.reports?.year}-${filters.reports?.month?.toString().padStart(2, '0')}-31`}
                                />
                            </InputLabel>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="untilDay">Al:</InputLabel.Label>
                                <InputLabel.Field
                                    type="date"
                                    name="untilDay"
                                    value={filters.natures?.untilDay}
                                    onChange={handleChange}
                                    min={`${filters.reports?.year}-${filters.reports?.month?.toString().padStart(2, '0')}-01`}
                                    max={`${filters.reports?.year}-${filters.reports?.month?.toString().padStart(2, '0')}-31`}
                                />
                            </InputLabel>
                        </>
                    }
                    {filters.distribution == 'weekly' &&
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="month">Día:</InputLabel.Label>
                                <Select name="month" value={filters.natures?.weekday} onChange={handleChange}>
                                    <Select.Option value="1">Lunes</Select.Option>
                                    <Select.Option value="2">Martes</Select.Option>
                                    <Select.Option value="3">Miércoles</Select.Option>
                                    <Select.Option value="4">Jueves</Select.Option>
                                    <Select.Option value="5">Viernes</Select.Option>
                                    <Select.Option value="6">Sábado</Select.Option>
                                    <Select.Option value="0">Domingo</Select.Option>
                                </Select>
                            </InputLabel>
                        </>
                    }
                    {(filters.distribution == 'hourly') &&
                        <>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="sinceTime">Desde:</InputLabel.Label>
                                <InputLabel.Field type="date" name="sinceTime" value={filters.natures?.sinceTime} onChange={handleChange} />
                            </InputLabel>
                            <InputLabel horizontal={true}>
                                <InputLabel.Label htmlFor="untilTime">Hasta:</InputLabel.Label>
                                <InputLabel.Field type="date" name="untilTime" value={filters.natures?.untilTime} onChange={handleChange} />
                            </InputLabel>
                        </>
                    }
                </div>}
        </div>
    )
}

export default NaturesGraph;