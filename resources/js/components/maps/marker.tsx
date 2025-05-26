import { AdvancedMarker, AdvancedMarkerProps, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';

export const Marker = (
    props: AdvancedMarkerProps & {
        onMarkerClick?: (marker: google.maps.marker.AdvancedMarkerElement) => void;
    },
) => {
    const { children, onMarkerClick, ...advancedMarkerProps } = props;
    const [markerRef, marker] = useAdvancedMarkerRef();

    return (
        <AdvancedMarker
            onClick={() => {
                if (marker && onMarkerClick) {
                    onMarkerClick(marker);
                }
            }}
            ref={markerRef}
            {...advancedMarkerProps}
        >
            {children}
        </AdvancedMarker>
    );
};
