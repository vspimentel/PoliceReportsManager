import { HeatmapData } from '@/types/components/map';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useEffect, useMemo } from 'react';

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
        heatmap.setData(data.map((report) => ({ location: new google.maps.LatLng(parseFloat(report.lat), parseFloat(report.lng)), weight: 1 })));
        heatmap.setOptions({ maxIntensity: 1 });
    }, [heatmap, data, map]);

    return null;
};

export default HeatmapLayer;
