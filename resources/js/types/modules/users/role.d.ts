import { Permission } from './permission';
import { Unit } from './unit';

type Pivot = {
    granted_at: string;
};

export type Role = {
    id: number;
    unit_id: number;
    name: string;
    guard_name: string;
    created_at: string;
    updated_at: string;
    permissions: Permission[];
    unit: Unit;
    pivot: Pivot;
};
