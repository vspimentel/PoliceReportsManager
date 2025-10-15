import InputLabel from "../ui/input-label";
import GoogleMap, { MapRef } from "../maps/google-map";
import { HeatmapData } from "@/types/components/map";
import { NaturesCount, TypeNatures } from "@/types/modules/statistics/heatmap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../ui/icon";
import { ChevronDown, ChevronRight } from "lucide-react";
import CheckboxLabel from "../ui/checkbox-label";
import { REPORT_TYPES } from "@/lib/constants";
import { useStatisticsContext } from "@/lib/hooks/use-statistics-context";
import useLoader from "@/lib/hooks/use-loader";
import { StatisticsContext } from "@/lib/contexts/statistics-context";

const NatureTreeItem = ({ type, natures }: { type: string; natures: TypeNatures }) => {

    const { setFilters, filters } = useStatisticsContext();

    const [isExpanded, setIsExpanded] = useState<boolean>((filters.heatmap?.natures?.some(n => natures.natures.map(n => n.nature).includes(n))
        || filters.heatmap?.types?.includes(type)) || false);
    const [parentChecked, setParentChecked] = useState<boolean>(filters.heatmap?.types?.includes(type) || false);
    const [childrenChecked, setChildrenChecked] = useState<string[]>(filters.heatmap?.types?.includes(type)
        ? natures.natures.map(n => n.nature)
        : filters.heatmap?.natures || []);

    useEffect(() => {
        setParentChecked(filters.heatmap?.types?.includes(type) || false);
        setChildrenChecked(filters.heatmap?.types?.includes(type)
            ? natures.natures.map(n => n.nature)
            : filters.heatmap?.natures || []);
        setIsExpanded((filters.heatmap?.natures?.some(n => natures.natures.map(n => n.nature).includes(n))
            || filters.heatmap?.types?.includes(type)) || false);
    }, [filters.heatmap]);

    const handleToggle = () => setIsExpanded(!isExpanded)

    const handleParentCheckbox = (checked: boolean, value: string) => {
        setParentChecked(checked);
        setChildrenChecked(checked ? natures.natures.map(n => n.nature) : []);
        setFilters((data) => ({
            ...data,
            heatmap: {
                ...data.heatmap,
                types: checked
                    ? [...data.heatmap?.types || [], value]
                    : (data.heatmap?.types || []).filter(type => type !== value),
                natures: (data.heatmap?.natures || []).filter(nature => !natures.natures.map(n => n.nature).includes(nature))
            }
        }
        ));
    }

    const handleCheckbox = (checked: boolean, value: string) => {
        setChildrenChecked(prev => {
            const checkedNatures = checked ? [...prev, value] : prev.filter(n => n !== value);
            const allChecked = checkedNatures.length === natures.natures.length;
            setParentChecked(allChecked);
            const parentChecked = filters.heatmap?.types?.includes(type);
            setFilters((data) => ({
                ...data,
                heatmap: {
                    ...data.heatmap,
                    types: allChecked
                        ? [...data.heatmap?.types || [], type]
                        : (data.heatmap?.types || []).filter(t => t !== type),
                    natures: allChecked
                        ? (data.heatmap?.natures || []).filter(nature => !natures.natures.map(n => n.nature).includes(nature))
                        : (checked
                            ? [...data.heatmap?.natures || [], value]
                            : (parentChecked
                                ? [...(data.heatmap?.natures || []), ...natures.natures.map(n => n.nature).filter(n => n !== value)]
                                : (data.heatmap?.natures || []).filter(nature => nature !== value)
                            )
                        )
                }
            }));
            return checkedNatures;
        });
    }

    return (
        <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1 hover:bg-gray-50">
                <div className="cursor-pointer select-none" onClick={handleToggle}>
                    {isExpanded ? <Icon iconNode={ChevronDown} /> : <Icon iconNode={ChevronRight} />}
                </div>
                <CheckboxLabel>
                    <CheckboxLabel.Box
                        onChange={(e) => handleParentCheckbox(e.target.checked, type)}
                        value={parentChecked}
                        id={type}
                        className="shrink-0"
                    />
                    <CheckboxLabel.Label htmlFor={type} className="uppercase">{REPORT_TYPES[type].plural} ({natures.count})</CheckboxLabel.Label>
                </CheckboxLabel>
            </div>
            {isExpanded && (
                <div className="ml-11 flex flex-col gap-1">
                    {natures.natures.map((nature, i) => (
                        <CheckboxLabel key={`${type}-${i}`}>
                            <CheckboxLabel.Box
                                onChange={(e) => handleCheckbox(e.target.checked, nature.nature)}
                                value={childrenChecked.includes(nature.nature)}
                                id={`${type}-${i}`}
                                className="shrink-0"
                            />
                            <CheckboxLabel.Label htmlFor={`${type}-${i}`} className="text-nowrap">{nature.nature} ({nature.count})</CheckboxLabel.Label>
                        </CheckboxLabel>
                    ))}
                </div>
            )}
        </div>
    );
};

const HeatmapStatistics = ({ coords, natures }: { coords: HeatmapData[]; natures: NaturesCount[] }) => {

    const list = useMemo(() => natures.reduce((acc, nature) => ({
        ...acc,
        [nature.report_class]: {
            count: (acc[nature.report_class]?.count || 0) + nature.count,
            natures: [...(acc[nature.report_class]?.natures || []), { nature: nature.nature, count: nature.count }]
        }
    }), {} as Record<string, TypeNatures>), [natures]);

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

    const mapRef = useRef<MapRef>(null);
    const [isFullScreen, setIsFullScreen] = useState(false);

    const handleFullScreenChange = (isFullScreen: boolean) => {
        setIsFullScreen(isFullScreen);
    }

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
                    {Object.entries(list).map(([type, data]) => (
                        <NatureTreeItem key={type} type={type} natures={data} />
                    ))}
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
            <div className="w-full flex gap-5 h-[390px]">
                <div className="w-3/8 flex flex-col border rounded-xs bg-primary-500 h-full">
                    <div className="w-full p-3 font-inria text-xl border-b">
                        Mapa de calor
                    </div>
                    <div className="w-full flex-1 min-h-0 flex gap-3 p-3">
                        <div className="flex flex-col gap-2 w-2/3 ">
                            <div>Naturaleza/Tipo</div>
                            <div className="bg-white border flex-1 p-2 rounded-xs flex flex-col gap-1 overflow-auto scrollbar-thin ">
                                {Object.entries(list).map(([type, data]) => (
                                    <NatureTreeItem key={type} type={type} natures={data} />
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 flex-1 justify-between">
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
                <div className="flex-1 border h-full aspect-video">
                    <GoogleMap
                        heatmapData={coords}
                        mapTypeControl={false}
                        streetViewControl={false}
                        zoomControl={false}
                        cameraControl={false}
                        controlSize={22}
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