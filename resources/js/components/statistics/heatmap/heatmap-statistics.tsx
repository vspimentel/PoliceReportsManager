import { StatisticsContext } from '@/lib/contexts/statistics-context';
import useLoader from '@/lib/hooks/use-loader';
import { useStatisticsContext } from '@/lib/hooks/use-statistics-context';
import { HeatmapData } from '@/types/components/map';
import { NaturesCount, TypeNatures } from '@/types/modules/statistics/heatmap';
import { ControlPosition } from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import GoogleMap, { MapRef } from '../../maps/google-map';
import InputLabel from '../../ui/input-label';
import NatureTree from './nature-tree';

const HeatmapStatistics = ({ coords, natures }: { coords: HeatmapData[]; natures: NaturesCount[] }) => {
    const { setFilters, filters, action, processing } = useStatisticsContext();
    const { showLoader, hideLoader } = useLoader('Cargando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    useEffect(() => {
        action(route('statistics.index'), {
            only: ['coords', 'filters'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }, [filters.heatmap]);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = e.target;
            setFilters((data) => ({
                ...data,
                heatmap: {
                    ...data.heatmap,
                    [name]: value,
                },
            }));
        },
        [setFilters],
    );

    const list = useMemo(
        () =>
            natures.reduce(
                (acc, nature) => ({
                    ...acc,
                    [nature.report_unit]: {
                        count: (acc[nature.report_unit]?.count || 0) + nature.count,
                        natures: [...(acc[nature.report_unit]?.natures || []), { nature: nature.nature, count: nature.count }],
                    },
                }),
                {} as Record<string, TypeNatures>,
            ),
        [natures],
    );

    const mapRef = useRef<MapRef>(null);
    const [isFullScreen, setIsFullScreen] = useState(false);

    const handleFullScreenChange = (isFullScreen: boolean) => {
        setIsFullScreen(isFullScreen);
    };

    const natureTree = useMemo(
        () => Object.entries(list).map(([type, data]) => <NatureTree key={type} type={type} natures={data} />),
        [list, filters.heatmap],
    );

    const fullScreenPanel = useMemo(
        () => (
            <StatisticsContext.Provider value={{ setFilters, filters, action, processing }}>
                <div className="bg-primary-500 fixed top-5 left-5 flex w-70 flex-col gap-2 rounded-xs border p-3 shadow-lg">
                    <div className="text-base">Fecha</div>
                    <div className="flex flex-col gap-1">
                        <InputLabel>
                            <InputLabel.Label htmlFor="since">Desde el:</InputLabel.Label>
                            <InputLabel.Field name="sinceDate" type="date" onChange={handleChange} defaultValue={filters.heatmap.sinceDate} />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="until">Hasta el:</InputLabel.Label>
                            <InputLabel.Field name="untilDate" type="date" onChange={handleChange} defaultValue={filters.heatmap.untilDate} />
                        </InputLabel>
                    </div>
                    <div className="text-base">Hora</div>
                    <div className="flex flex-col gap-1">
                        <InputLabel>
                            <InputLabel.Label htmlFor="since">Desde las:</InputLabel.Label>
                            <InputLabel.Field name="sinceTime" type="time" onChange={handleChange} defaultValue={filters.heatmap.sinceTime} />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="until">Hasta las:</InputLabel.Label>
                            <InputLabel.Field name="untilTime" type="time" onChange={handleChange} defaultValue={filters.heatmap.untilTime} />
                        </InputLabel>
                    </div>
                    <div className="text-base">Naturaleza/Tipo</div>
                    <div className="scrollbar-thin flex h-80 flex-col gap-1 overflow-auto rounded-xs border bg-white p-2">{natureTree}</div>
                </div>
            </StatisticsContext.Provider>
        ),
        [filters.heatmap, list],
    );

    useEffect(() => {
        if (!isFullScreen) return;
        mapRef.current?.append(fullScreenPanel);
    }, [filters.heatmap, isFullScreen]);

    return (
        <>
            <div className="flex h-[390px] w-full gap-5 2xl:h-[490px]">
                <div className="bg-primary-500 flex h-full w-3/8 flex-col rounded-xs border">
                    <div className="font-inria w-full border-b p-3 text-xl">Mapa de calor</div>
                    <div className="flex min-h-0 w-full flex-1 gap-3 p-3">
                        <div className="flex w-2/3 flex-col gap-2">
                            <div>Naturaleza/Tipo</div>
                            <div className="scrollbar-thin flex flex-1 flex-col gap-1 overflow-auto rounded-xs border bg-white p-2">{natureTree}</div>
                        </div>
                        <div className="flex flex-1 flex-col gap-2">
                            <div>Fecha</div>
                            <div className="flex flex-col gap-1">
                                <InputLabel>
                                    <InputLabel.Label htmlFor="since">Desde el:</InputLabel.Label>
                                    <InputLabel.Field name="sinceDate" type="date" onChange={handleChange} defaultValue={filters.heatmap.sinceDate} />
                                </InputLabel>
                                <InputLabel>
                                    <InputLabel.Label htmlFor="until">Hasta el:</InputLabel.Label>
                                    <InputLabel.Field name="untilDate" type="date" onChange={handleChange} defaultValue={filters.heatmap.untilDate} />
                                </InputLabel>
                            </div>
                            <div>Hora</div>
                            <div className="flex flex-col gap-1">
                                <InputLabel>
                                    <InputLabel.Label htmlFor="since">Desde las:</InputLabel.Label>
                                    <InputLabel.Field name="sinceTime" type="time" onChange={handleChange} defaultValue={filters.heatmap.sinceTime} />
                                </InputLabel>
                                <InputLabel>
                                    <InputLabel.Label htmlFor="until">Hasta las:</InputLabel.Label>
                                    <InputLabel.Field name="untilTime" type="time" onChange={handleChange} defaultValue={filters.heatmap.untilTime} />
                                </InputLabel>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="relative aspect-video h-full flex-1 border">
                    <GoogleMap
                        heatmapData={coords}
                        zoomControl={false}
                        cameraControl={false}
                        controlSize={22}
                        mapTypeControlOptions={{ position: ControlPosition.TOP_CENTER }}
                        clickableIcons={false}
                        onFullScreenChange={handleFullScreenChange}
                        ref={mapRef}
                    />
                </div>
            </div>
        </>
    );
};

export default HeatmapStatistics;
