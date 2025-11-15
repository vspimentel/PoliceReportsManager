import { Bounds, HeatmapData, MarkerData } from '@/types/components/map';
import { usePage } from '@inertiajs/react';
import { APIProvider, Map, MapProps } from '@vis.gl/react-google-maps';
import { forwardRef, ReactNode, useImperativeHandle, useRef } from 'react';
import DrawManager from './draw-manager';
import EventManager, { EventManagerRef } from './event-manager';
import HeatmapLayer from './heatmap';
import MarkersManager from './markers-manager';

export interface MapRef {
    append: (component: ReactNode) => void;
}

export type GoogleMapProps = {
    markersData?: MarkerData[];
    heatmapData?: HeatmapData[];
    drawable?: boolean;
    showInfoWindows?: boolean;
    defaultMapBounds?: Bounds;
    onBoundsChange?: (bounds: Bounds) => void;
    onFullScreenChange?: (isFullScreen: boolean) => void;
};

export const GoogleMap = forwardRef<MapRef, GoogleMapProps & MapProps>(
    (
        {
            heatmapData,
            markersData,
            showInfoWindows = true,
            drawable = false,
            defaultMapBounds,
            onBoundsChange = () => {},
            onFullScreenChange = () => {},
            ...props
        },
        ref,
    ) => {
        const apiKey = usePage().props.maps_api_key as string;

        const eventManagerRef = useRef<EventManagerRef>(null);

        useImperativeHandle(
            ref,
            () => ({
                append: (component: ReactNode) => eventManagerRef.current?.append(component),
            }),
            [],
        );

        return (
            <APIProvider apiKey={apiKey}>
                <Map mapId="map" defaultCenter={{ lat: -19.047910073039457, lng: -65.25956031207465 }} defaultZoom={15} {...props}>
                    {markersData && <MarkersManager markersData={markersData} showInfoWindows={showInfoWindows} />}
                </Map>
                <EventManager onFullScreenChange={onFullScreenChange} ref={eventManagerRef} />
                {heatmapData && <HeatmapLayer data={heatmapData} />}
                {drawable && <DrawManager onBoundsChange={onBoundsChange} defaultMapBounds={defaultMapBounds} />}
            </APIProvider>
        );
    },
);

export default GoogleMap;
