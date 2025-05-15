import { usePage } from '@inertiajs/react';
import { APIProvider, Map, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useEffect, useMemo, useState } from 'react';
import Button from './button';

export type HeatmapData = {
    lng: number;
    lat: number;
};

export type Bounds = {
    ne: { lat: number; lng: number };
    sw: { lat: number; lng: number };
};

type GoogleMapProps = {
    heatmapData?: HeatmapData[];
    drawable: boolean;
    defaultBounds?: Bounds;
    onBoundsChange: (bounds: Bounds) => void;
};

export default function GoogleMap({ heatmapData, drawable, defaultBounds, onBoundsChange }: GoogleMapProps) {
    const apiKey = usePage().props.maps_api_key as string;

    return (
        <APIProvider apiKey={apiKey}>
            <Map
                defaultCenter={{ lat: -19.047910073039457, lng: -65.25956031207465 }}
                defaultZoom={15}
                mapTypeControl={false}
                streetViewControl={false}
                zoomControl={false}
                cameraControl={false}
                controlSize={22}
            />

            {heatmapData && <HeatmapLayer data={heatmapData} />}

            {drawable && <DrawBounds onBoundsChange={onBoundsChange} defaultBounds={defaultBounds} />}
        </APIProvider>
    );
}

const HeatmapLayer = ({ data }: { data: HeatmapData[] }) => {
    const map = useMap();
    const visualization = useMapsLibrary('visualization');

    const heatmap = useMemo(() => {
        if (!visualization) return null;
        return new google.maps.visualization.HeatmapLayer();
    }, [visualization]);

    useEffect(() => {
        if (!heatmap || !map) return;

        heatmap.setMap(map);
        heatmap.setData(data.map((report) => ({ location: new google.maps.LatLng(report.lat, report.lng), weight: 1 })));
        heatmap.setOptions({
            maxIntensity: 1,
        });
    }, [heatmap, data, map]);

    return null;
};

const DrawBounds = ({ defaultBounds, onBoundsChange }: { defaultBounds?: Bounds; onBoundsChange: (bounds: Bounds) => void }) => {
    const map = useMap();
    const drawing = useMapsLibrary('drawing');
    const [filter, setFilter] = useState<google.maps.Rectangle | null>(null);

    const drawingManager = useMemo(() => {
        if (!drawing) return null;
        return new drawing.DrawingManager({
            drawingControl: true,
            drawingControlOptions: {
                position: google.maps.ControlPosition.TOP_CENTER,
                drawingModes: [google.maps.drawing.OverlayType.RECTANGLE],
            },
            rectangleOptions: {
                editable: true,
                draggable: true,
            },
        });
    }, [drawing]);

    useEffect(() => {
        if (!map) return;
        if (filter) return;

        if (defaultBounds && defaultBounds.ne && defaultBounds.sw) {
            const ne = new google.maps.LatLng(defaultBounds.ne.lat, defaultBounds.ne.lng);
            const sw = new google.maps.LatLng(defaultBounds.sw.lat, defaultBounds.sw.lng);
            const rectangle = new google.maps.Rectangle({
                bounds: new google.maps.LatLngBounds(sw, ne),
                editable: true,
            });
            rectangle.setMap(map);
            map.fitBounds(rectangle.getBounds() as google.maps.LatLngBounds);
            setFilter(rectangle);
        }
    }, [defaultBounds, map, filter]);

    useEffect(() => {
        if (!drawingManager || !map) return;

        drawingManager.addListener('rectanglecomplete', (rectangle: google.maps.Rectangle) => {
            if (filter) {
                filter.setMap(null);
            }
            rectangle.setMap(map);
            const bounds = rectangle.getBounds();
            if (bounds) {
                const ne = bounds.getNorthEast();
                const sw = bounds.getSouthWest();
                onBoundsChange({
                    ne: { lat: ne.lat(), lng: ne.lng() },
                    sw: { lat: sw.lat(), lng: sw.lng() },
                });
            }
            setFilter(rectangle);
        });

        drawingManager.setMap(map);
    }, [drawingManager, map, onBoundsChange, filter]);

    const handleDeleteFilter = () => {
        if (filter) {
            filter.setMap(null);
            onBoundsChange({ ne: null, sw: null } as any);
            setFilter(null);
        }
    };

    if (filter) {
        return (
            <Button className="bg-primary-500 absolute bottom-2 left-2 px-2 py-1 text-xs" onClick={handleDeleteFilter}>
                Eliminar selección
            </Button>
        );
    } else {
        return null;
    }
};
