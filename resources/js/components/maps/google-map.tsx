import { GoogleMapProps } from '@/types/components/map';
import { usePage } from '@inertiajs/react';
import { APIProvider, Map, MapProps } from '@vis.gl/react-google-maps';
import HeatmapLayer from './heatmap';
import MarkersManager from './markers-manager';
import DrawManager from './draw-manager';

export default function GoogleMap({
    heatmapData,
    markersData,
    showInfoWindows = true,
    drawable = false,
    defaultBounds,
    onBoundsChange = () => { },
    ...props
}: GoogleMapProps & MapProps) {
    const apiKey = usePage().props.maps_api_key as string;

    return (
        <APIProvider apiKey={apiKey}>
            <Map mapId="map" defaultCenter={{ lat: -19.047910073039457, lng: -65.25956031207465 }} defaultZoom={15} {...props}>
                {markersData && <MarkersManager markersData={markersData} showInfoWindows={showInfoWindows} />}
            </Map>
            {heatmapData && <HeatmapLayer data={heatmapData} />}
            {drawable && <DrawManager onBoundsChange={onBoundsChange} defaultBounds={defaultBounds} />}
        </APIProvider>
    );
}
