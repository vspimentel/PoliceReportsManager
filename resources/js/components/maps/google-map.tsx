import { GoogleMapProps } from '@/types/components/map';
import { usePage } from '@inertiajs/react';
import { APIProvider, Map } from '@vis.gl/react-google-maps';
import DrawBounds from './draw-manager';
import HeatmapLayer from './heatmap';
import MarkersManager from './markers-manager';

export default function GoogleMap({
    heatmapData,
    markersData,
    showInfoWindows = true,
    drawable = false,
    defaultBounds,
    onBoundsChange = () => {},
}: GoogleMapProps) {
    const apiKey = usePage().props.maps_api_key as string;

    return (
        <APIProvider apiKey={apiKey}>
            <Map
                mapId="map"
                defaultCenter={{ lat: -19.047910073039457, lng: -65.25956031207465 }}
                defaultZoom={15}
                mapTypeControl={false}
                streetViewControl={false}
                zoomControl={false}
                cameraControl={false}
                controlSize={22}
                onClick={() => {}}
                clickableIcons={false}
            >
                {markersData && <MarkersManager markersData={markersData} showInfoWindows={showInfoWindows} />}
            </Map>

            {heatmapData && <HeatmapLayer data={heatmapData} />}

            {drawable && <DrawBounds onBoundsChange={onBoundsChange} defaultBounds={defaultBounds} />}
        </APIProvider>
    );
}
