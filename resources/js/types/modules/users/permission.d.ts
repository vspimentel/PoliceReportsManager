import { Person } from '../people/people';
import { AnyPivot } from '../people/pivots';
import { AnyComplement } from '../reports/complements';
import { Report } from '../reports/reports';
import { Unit } from './unit';
import { User } from './user';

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
    target: Report<AnyComplement> | Person<AnyPivot> | User;
    target_type: string;
    target_id: number;
};

export type PermissionForm = {
    unit: string;
    module: string;
    action: string;
};

export type TemporaryPermissionForm = {
    time: string;
    scope: string;
    target: number | null;
} & PermissionForm;
