import { GalleryImage, InputImage } from '@/types/components/images';
import { Bounds } from '@/types/components/map';
import { PageLink } from '@/types/components/pagination';
import { User } from '../users/user';

export type Report<T> = {
    area: string;
    complainant_name: string;
    deleted: boolean;
    department: string;
    district: string;
    event_datetime: string;
    id: number;
    images: GalleryImage[];
    investigator: string;
    lat: string;
    lng: string;
    municipality: string;
    observation: string;
    place: string;
    prosecutor: string;
    province: string;
    referral: string;
    register_datetime: string;
    related_reports: Report<T>[];
    report_unit: string;
    report_code: string;
    report_datetime: string;
    report_type: string;
    street: string;
    unit: string;
    user_id: number;
    zone: string;
    created_at: string;
    updated_at: string;
    complement: T;
    user: User;
};

export type ReportForm<T> = {
    report_code: string;
    register_datetime: string;
    report_datetime: string;
    report_unit: string;
    event_datetime: string;
    lng: string;
    lat: string;
    department: string;
    province: string;
    municipality: string;
    area: string;
    zone: string;
    district: string;
    street: string;
    place: string;
    complainant_name: string;
    report_type: string;
    unit: string;
    investigator: string;
    referral: string;
    prosecutor: string;
    observation: string;
    related_reports: number[];
    images: InputImage[];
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
    units: string[];
    bounds: Bounds;
    page: number;
    sortBy: string;
    order: string;
};
