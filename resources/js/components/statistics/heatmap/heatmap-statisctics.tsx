import InputLabel from "../../ui/input-label";
import GoogleMap, { MapRef } from "../../maps/google-map";
import { HeatmapData } from "@/types/components/map";
import { NaturesCount, TypeNatures } from "@/types/modules/statistics/heatmap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStatisticsContext } from "@/lib/hooks/use-statistics-context";
import useLoader from "@/lib/hooks/use-loader";
import { StatisticsContext } from "@/lib/contexts/statistics-context";
import NatureTree from "./nature-tree";
import { ControlPosition } from "@vis.gl/react-google-maps";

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

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters((data) => ({
            ...data,
            heatmap: {
                ...data.heatmap,
                [name]: value,
            },
        }));
    }, [setFilters]);

    const list = useMemo(() => natures.reduce((acc, nature) => ({
        ...acc,
        [nature.report_unit]: {
            count: (acc[nature.report_unit]?.count || 0) + nature.count,
            natures: [...(acc[nature.report_unit]?.natures || []), { nature: nature.nature, count: nature.count }]
        }
    }), {} as Record<string, TypeNatures>), [natures]);

    const mapRef = useRef<MapRef>(null);
    const [isFullScreen, setIsFullScreen] = useState(false);

    const handleFullScreenChange = (isFullScreen: boolean) => {
        setIsFullScreen(isFullScreen);
    }

    const natureTree = useMemo(() => (
        Object.entries(list).map(([type, data]) => (
            <NatureTree key={type} type={type} natures={data} />
        ))
    ), [list, filters.heatmap]);

    const fullScreenPanel = useMemo(() => (
        <StatisticsContext.Provider value={{ setFilters, filters, action, processing }}>
            <div className="fixed top-5 left-5 flex flex-col w-70 gap-2 border bg-primary-500 p-3 rounded-xs shadow-lg">
                <div className="text-base">Fecha</div>
                <div className="flex flex-col gap-1">
                    <InputLabel>
                        <InputLabel.Label htmlFor='since'>Desde el:</InputLabel.Label>
                        <InputLabel.Field name='sinceDate' type="date" onChange={handleChange} defaultValue={filters.heatmap?.sinceDate} />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor='until'>Hasta el:</InputLabel.Label>
                        <InputLabel.Field name='untilDate' type="date" onChange={handleChange} defaultValue={filters.heatmap?.untilDate} />
                    </InputLabel>
                </div>
                <div className="text-base">Hora</div>
                <div className="flex flex-col gap-1">
                    <InputLabel>
                        <InputLabel.Label htmlFor='since'>Desde las:</InputLabel.Label>
                        <InputLabel.Field name='sinceTime' type="time" onChange={handleChange} defaultValue={filters.heatmap?.sinceTime} />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor='until'>Hasta las:</InputLabel.Label>
                        <InputLabel.Field name='untilTime' type="time" onChange={handleChange} defaultValue={filters.heatmap?.untilTime} />
                    </InputLabel>
                </div>
                <div className="text-base">Naturaleza/Tipo</div>
                <div className="bg-white border p-2 rounded-xs flex flex-col gap-1 overflow-auto scrollbar-thin h-80">
                    {natureTree}
                </div>
            </div>
        </StatisticsContext.Provider>
    ), [filters.heatmap, list]);

    useEffect(() => {
        if (!isFullScreen) return;
        mapRef.current?.append((fullScreenPanel))
    }, [filters.heatmap, isFullScreen])

    return (
        <>
            <div className="w-full flex gap-5 h-[390px] 2xl:h-[490px]">
                <div className="w-3/8 flex flex-col border rounded-xs bg-primary-500 h-full">
                    <div className="w-full p-3 font-inria text-xl border-b">
                        Mapa de calor
                    </div>
                    <div className="w-full flex-1 min-h-0 flex gap-3 p-3">
                        <div className="flex flex-col gap-2 w-2/3 ">
                            <div>Naturaleza/Tipo</div>
                            <div className="bg-white border flex-1 p-2 rounded-xs flex flex-col gap-1 overflow-auto scrollbar-thin ">
                                {natureTree}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <div>Fecha</div>
                            <div className="flex flex-col gap-1">
                                <InputLabel >
                                    <InputLabel.Label htmlFor='since'>Desde el:</InputLabel.Label>
                                    <InputLabel.Field name='sinceDate' type="date" onChange={handleChange} defaultValue={filters.heatmap?.sinceDate} />
                                </InputLabel>
                                <InputLabel>
                                    <InputLabel.Label htmlFor='until'>Hasta el:</InputLabel.Label>
                                    <InputLabel.Field name='untilDate' type="date" onChange={handleChange} defaultValue={filters.heatmap?.untilDate} />
                                </InputLabel>
                            </div>
                            <div>Hora</div>
                            <div className="flex flex-col gap-1">
                                <InputLabel >
                                    <InputLabel.Label htmlFor='since'>Desde las:</InputLabel.Label>
                                    <InputLabel.Field name='sinceTime' type="time" onChange={handleChange} defaultValue={filters.heatmap?.sinceTime} />
                                </InputLabel>
                                <InputLabel>
                                    <InputLabel.Label htmlFor='until'>Hasta las:</InputLabel.Label>
                                    <InputLabel.Field name='untilTime' type="time" onChange={handleChange} defaultValue={filters.heatmap?.untilTime} />
                                </InputLabel>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex-1 border h-full aspect-video relative">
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
            </div >
        </>
    )
}

export default HeatmapStatistics;