import { Person } from '@/types/modules/people/people';
import { AnyPivot } from '@/types/modules/people/pivots';
import { AnyComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import { Auth, User } from '@/types/modules/users/user';
import { usePage } from '@inertiajs/react';

export function useAuth() {
    const auth = usePage().props.auth as Auth;
    const user = auth.user;

    const allPermissions = () => {
        if (!user) return [];

        const permissions = [
            ...user.roles.flatMap((r) => r.permissions.map((p) => ({ name: p.name, unit: p.unit.name }))),
            ...user.permissions.map((p) => ({ name: p.name, unit: p.unit.name })),
        ];

        return permissions;
    };

    const allTemporaryPermissions = () => {
        if (!user) return [];

        const permissions = user.active_temporary_permissions.map((tp) => ({
            name: tp.permission.name,
            unit: tp.permission.unit.name,
            target: tp.target_id,
            type: tp.target_type,
        }));

        return permissions;
    };

    const hasUnitPermission = (permission: string, unit: string) => {
        if (!user) return false;
        if (allPermissions().some((p) => p.name === permission && p.unit === 'central')) return true;
        return allPermissions().some((p) => p.name === permission && p.unit === unit);
    };

    const hasTemporaryPermission = (permission: string, unit: string, target?: number, model?: 'Report' | 'Person' | 'User') => {
        if (!user) return false;

        if (target && model)
            return allTemporaryPermissions().some(
                (p) => p.name === permission && p.unit === unit && p.target === target && p.type === `App\\Models\\${model}`,
            );
        else return allTemporaryPermissions().some((p) => p.name === permission && p.unit === unit);
    };

    const canDo = (permission: string, unit: string, target?: number, model?: 'Report' | 'Person' | 'User') => {
        return hasUnitPermission(permission, unit) || hasTemporaryPermission(permission, unit, target, model);
    };

    const isReport = (resource: Report<AnyComplement> | Person<AnyPivot> | User): resource is Report<AnyComplement> => {
        return 'report_code' in resource;
    };

    const isPerson = (resource: Report<AnyComplement> | Person<AnyPivot> | User): resource is Person<AnyPivot> => {
        return 'ci' in resource;
    };

    const isUser = (resource: Report<AnyComplement> | Person<AnyPivot> | User): resource is User => {
        return 'email' in resource;
    };

    const getResourceUnits = (resource: Report<AnyComplement> | Person<AnyPivot> | User): string[] => {
        if (isReport(resource)) {
            return [resource.report_unit];
        } else if (isPerson(resource)) {
            return [...resource.units.map((u) => u.unit)];
        } else if (isUser(resource)) {
            return [resource.roles[0]?.unit.name];
        } else {
            return [] as string[];
        }
    };

    const getResourceType = (resource: Report<AnyComplement> | Person<AnyPivot> | User): 'Report' | 'Person' | 'User' | undefined => {
        if (isReport(resource)) {
            return 'Report';
        } else if (isPerson(resource)) {
            return 'Person';
        } else if (isUser(resource)) {
            return 'User';
        } else {
            return undefined;
        }
    };

    const canAccess = (permission: string, resource: Report<AnyComplement> | Person<AnyPivot> | User) => {
        const type = getResourceType(resource);
        const units = getResourceUnits(resource);
        for (const unit of units) {
            if (canDo(permission, unit, resource.id, type)) return true;
        }
        return false;
    };

    const hasAnyPermissionTo = (permission: string) => {
        if (!user) return false;
        return allPermissions().some((p) => p.name === permission) || allTemporaryPermissions().some((p) => p.name === permission);
    };

    return {
        user,
        allPermissions,
        allTemporaryPermissions,
        hasUnitPermission,
        hasTemporaryPermission,
        hasAnyPermissionTo,
        canDo,
        canAccess,
        isReport,
        isPerson,
        isUser,
        getResourceUnits,
        getResourceType,
    };
}
