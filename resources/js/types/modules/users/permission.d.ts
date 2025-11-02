import { Unit } from './unit';

type Pivot = {
    granted_at: string;
};

export type Permission = {
    id: number;
    name: string;
    unit: Unit;
    pivot: Pivot;
};

export type TemporaryPermission = {
    id: number;
    granted_at: string;
    expires_at: string;
    permission: Permission;
    target_type: string;
    target_id: number;
};

export type PermissionForm = {
    unit: string;
    module: string;
    action: string;
};
