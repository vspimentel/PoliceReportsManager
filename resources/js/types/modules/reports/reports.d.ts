import { Image } from '@/types/components/images';

export type Report<T> = {
    area: string;
    complainant_name: string;
    created_at: string;
    deleted: boolean;
    department: string;
    event_datetime: string;
    id: number;
    images: Image[];
    investigator: string;
    lat: string;
    lng: string;
    municipality: string;
    observation: string;
    place: string;
    prosecutor: string;
    province: string;
    referral: string;
    register_date: string;
    related_reports: Report<T>[];
    report_class: string;
    report_code: string;
    report_datetime: string;
    report_type: string;
    street: string;
    unit: string;
    updated_at: string;
    user_id: number;
    zone: string;
    complement: T;
};

export type ReportRow = {
    id: number;
    report_code: string;
    event_datetime: string;
    department: string;
    municipality: string;
    street: string;
    nature: string;
};

export type ReportResponse = {
    data: ReportRow[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    links: PageLink[];
};

export type ReportFilters = {
    prompt: string;
    since: string;
    until: string;
    types: string[];
    bounds: Bounds;
    page: number;
};
