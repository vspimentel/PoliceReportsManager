import { MarkerData } from '@/types/components/map';
import { InfoWindow, Pin, useMap } from '@vis.gl/react-google-maps';
import { useEffect, useState } from 'react';
import { Marker } from './marker';

const MarkersManager = ({ markersData, showInfoWindows }: { markersData: MarkerData[]; showInfoWindows: boolean }) => {
    const [selectedMarker, setSelectedMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
    const [infoShown, setWindowShown] = useState(false);

    const handleWindowClose = () => setWindowShown(false);

    const handleMarkerClick = (marker: google.maps.marker.AdvancedMarkerElement) => {
        setSelectedMarker(marker);
        setWindowShown(true);
    };

    const handleMapClick = () => {
        if (selectedMarker) {
            console.log('click map');
            setWindowShown(false);
            setSelectedMarker(null);
        }
    };

    const map = useMap();

    useEffect(() => {
        if (!map || !markersData || markersData.length === 0) return;

        const bounds = new google.maps.LatLngBounds();
        markersData.forEach((marker) => {
            bounds.extend(new google.maps.LatLng(marker.lat, marker.lng));
        });

        google.maps.event.addListenerOnce(map, 'idle', () => {
            map.fitBounds(bounds);
            const zoom = map.getZoom();
            if (zoom !== undefined && zoom > 15) {
                map.setZoom(15);
            }
        });
    }, [map]);

    useEffect(() => {
        if (!map) return;
        map.addListener('click', handleMapClick);
    }, [map, selectedMarker]);

    return (
        <>
            {markersData &&
                markersData.map((marker, index) => {
                    return (
                        <Marker key={index} onMarkerClick={handleMarkerClick} position={{ lat: marker.lat, lng: marker.lng }}>
                            <Pin background={'#7bce9d'} borderColor={'#0f3728'} glyphColor={'#0f3728'} />
                        </Marker>
                    );
                })}
            {showInfoWindows && infoShown && selectedMarker && (
                <InfoWindow anchor={selectedMarker} headerDisabled={true} onClose={handleWindowClose}>
                    <div className='flex flex-col gap-1 p-2 bg-primary-300'>
                        {markersData
                            .find((marker) => marker.lat === selectedMarker.position?.lat &&
                                marker.lng === selectedMarker.position?.lng)?.infoWindow
                            || (<div className="font-bold">Sin información</div>)
                        }
                    </div>
                </InfoWindow>
            )}
        </>
    );
};

export default MarkersManager;
