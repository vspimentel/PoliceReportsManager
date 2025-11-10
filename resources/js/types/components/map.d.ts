export type HeatmapData = {
    id: number;
    lng: string;
    lat: string;
    report_code?: string;
    report_unit?: string;
    nature?: string;
    event_datetime?: string;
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
