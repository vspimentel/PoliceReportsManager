export type HeatmapData = {
    lng: number;
    lat: number;
};

export type MarkerData = {
    lat: number;
    lng: number;
    infoWindow?: React.ReactNode;
};

export type Bounds = {
    ne: { lat: number; lng: number };
    sw: { lat: number; lng: number };
};
