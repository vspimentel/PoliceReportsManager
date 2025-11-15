import useLoader from '@/lib/hooks/use-loader';
import { useStatisticsContext } from '@/lib/hooks/use-statistics-context';
import { REPORT_TYPES } from '@/lib/utils/constants';
import { ReportsCount as ReportsCountType } from '@/types/modules/statistics/counts';
import { useCallback, useEffect, useMemo } from 'react';
import CanDo from '../../ui/can-do';
import InputLabel from '../../ui/input-label';
import ReportsCount from './reports-count';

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

    const list = useMemo(
        () =>
            Object.keys(REPORT_TYPES).map((key) => {
                const count = counts.find((c) => c.report_unit === key);
                return {
                    report_unit: key,
                    count: count ? count.count : 0,
                };
            }),
        [counts],
    );

    return (
        <div className="bg-primary-500 flex w-full flex-col rounded-xs border border-black">
            <div className="flex w-full justify-between border-b border-black p-3">
                <div className="font-inria text-xl">Estadísticas generales</div>
                <div className="flex gap-3">
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="since">Desde el:</InputLabel.Label>
                        <InputLabel.Field onChange={handleChange} defaultValue={filters.counts.since} name="since" type="date" />
                    </InputLabel>
                    <InputLabel horizontal={true}>
                        <InputLabel.Label htmlFor="until">Hasta el:</InputLabel.Label>
                        <InputLabel.Field onChange={handleChange} defaultValue={filters.counts.until} name="until" type="date" />
                    </InputLabel>
                </div>
            </div>
            <div className="grid grid-cols-8 gap-1 p-3">
                {list.map((count) => (
                    <CanDo
                        permission={`statistics.view`}
                        unit={count.report_unit}
                        key={count.report_unit}
                        fallback={<ReportsCount.Fallback count={count} />}
                    >
                        <ReportsCount key={count.report_unit} count={count} />
                    </CanDo>
                ))}
            </div>
        </div>
    );
};

export default CountsStatistics;
