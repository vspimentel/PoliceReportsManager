import { Bounds } from '@/types/components/map';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useEffect, useMemo, useState } from 'react';
import Button from '../ui/button';

const DrawManager = ({ defaultMapBounds, onBoundsChange }: { defaultMapBounds?: Bounds; onBoundsChange: (bounds: Bounds) => void }) => {
    const map = useMap();
    const drawing = useMapsLibrary('drawing');
    const [filter, setFilter] = useState<google.maps.Rectangle | null>(null);

    const addEditEvent = (rectangle: google.maps.Rectangle) => {
        rectangle.addListener('bounds_changed', () => {
            const bounds = rectangle.getBounds();
            if (bounds) {
                const ne = bounds.getNorthEast();
                const sw = bounds.getSouthWest();
                onBoundsChange({
                    ne: { lat: ne.lat(), lng: ne.lng() },
                    sw: { lat: sw.lat(), lng: sw.lng() },
                });
            }
        });
    };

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

        if (defaultMapBounds && defaultMapBounds.ne && defaultMapBounds.sw) {
            const ne = new google.maps.LatLng(defaultMapBounds.ne.lat, defaultMapBounds.ne.lng);
            const sw = new google.maps.LatLng(defaultMapBounds.sw.lat, defaultMapBounds.sw.lng);
            const rectangle = new google.maps.Rectangle({
                bounds: new google.maps.LatLngBounds(sw, ne),
                editable: true,
            });
            rectangle.setMap(map);
            addEditEvent(rectangle);
            map.fitBounds(rectangle.getBounds() as google.maps.LatLngBounds);
            setFilter(rectangle);
        }
    }, [defaultMapBounds, map, filter]);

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
            drawingManager.setDrawingMode(null);
            addEditEvent(rectangle);
            setFilter(rectangle);
        });

        drawingManager.setMap(map);
    }, [drawingManager, map, filter]);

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

export default DrawManager;
