import { ReportsCount as ReportsCountType } from "@/types/modules/statistics/counts";
import { Icon } from "../ui/icon";
import InputLabel from "../ui/input-label";
import { REPORT_TYPES } from "@/lib/constants";
import useLoader from "@/lib/hooks/use-loader";
import { useCallback, useEffect } from "react";
import { useStatisticsContext } from "@/lib/hooks/use-statistics-context";

const CountsStatistics = ({ counts }: { counts: ReportsCountType[] }) => {

    const { filters, setFilters, action, processing } = useStatisticsContext();

    const { showLoader, hideLoader } = useLoader('Cargando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    useEffect(() => {
        action(route('statistics.index'), {
            only: ['counts', 'filters'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }, [filters.counts]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters((data) => ({
            ...data,
            counts: {
                ...data.counts,
                [name]: value,
            },
        }));
    }, []);

    counts = Object.keys(REPORT_TYPES).map((key) => {
        const count = counts.find(c => c.report_class === key);
        return {
            report_class: key,
            count: count ? count.count : 0,
        }
    });

    return (
        <div className="w-full border border-black rounded-xs bg-primary-500 flex flex-col">
            <div className="w-full flex justify-between p-3 border-b border-black">
                <div className="font-inria text-xl">Estadísticas generales</div>
                <div className="flex gap-3">
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor='since'>Desde el:</InputLabel.Label>
                        <InputLabel.Field onChange={handleChange} defaultValue={filters.counts?.since} name='since' type="date" />
                    </InputLabel>
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor='until'>Hasta el:</InputLabel.Label>
                        <InputLabel.Field onChange={handleChange} defaultValue={filters.counts?.until} name='until' type="date" />
                    </InputLabel>
                </div>
            </div>
            <div className="p-3 grid grid-cols-8 gap-1">
                {counts.map((count) => (
                    <ReportsCount key={count.report_class} count={count} />
                ))}
            </div>
        </div>
    );
}

const ReportsCount = ({ count }: { count: ReportsCountType }) => {
    return (
        <div className="w-full bg-white border rounded-xs p-3 h-25 flex flex-col gap-1 justify-center">
            <div className="flex items-center gap-1">
                <Icon iconNode={REPORT_TYPES[count.report_class].icon} className="w-8 h-8 leading-none" />
                <div className="text-3xl">{count.count}</div>
            </div>
            <div className="text-xs">{REPORT_TYPES[count.report_class].plural}</div>
        </div>
    )
}

export default CountsStatistics;