import { Auth } from "@/types/modules/users/user"
import { usePage } from "@inertiajs/react"


export function useAuth() {
    const auth = usePage().props.auth as Auth
    const user = auth.user

    const allPermissions = () => {
        if (!user) return []
        const permissions = [
            ...user.roles.flatMap(r => r.permissions.map(p => ({ name: p.name, unit: r.unit.name })))
        ]
        return permissions
    }

    const allTemporaryPermissions = () => {
        if (!user) return []
        const permissions = user.temporary_permissions.map(tp => ({ name: tp.permission.name, unit: tp.unit.name, target: tp.target_id, model: tp.target_type }))
        return permissions
    }

    const hasUnitPermission = (permission: string, unit: string) => {
        if (!user) return false
        return allPermissions().some(p => p.name === permission && p.unit === unit)
    }

    const hasTemporaryPermission = (permission: string, unit: string, target?: number, model?: string) => {
        if (!user) return false
        if (target && model) return allTemporaryPermissions().some(p => p.name === permission && p.unit === unit && p.target === target && p.model === model)
        else return allTemporaryPermissions().some(p => p.name === permission && p.unit === unit)
    }

    const canDo = (permission: string, unit: string, target?: number, model?: string) => {
        return hasUnitPermission(permission, unit) || hasTemporaryPermission(permission, unit, target, model)
    }

    const hasAnyPermissionTo = (permission: string) => {
        if (!user) return false
        return allPermissions().some(p => p.name === permission) || allTemporaryPermissions().some(p => p.name === permission)
    }

    return {
        user,
        hasUnitPermission,
        hasTemporaryPermission,
        canDo,
        hasAnyPermissionTo
    }
}