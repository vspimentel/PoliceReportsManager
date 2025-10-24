export type Auth = {
    user: User | null;
};

export type User = {
    id: number;
    name: string;
    email: string;
    photo: string | null;
    phone: string;
    ci: string;
    rank: string;
    unit: string;
    status: boolean;
    created_at: string;
    updated_at: string;
    last_login: string;
    roles: Role[];
    permissions: Permission[];
    temporary_permissions: TemporaryPermission[];
};

export type Unit = {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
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
};

export type Permission = {
    id: number;
    name: string;
    unit: Unit;
};

export type TemporaryPermission = {
    id: number;
    expires_at: string;
    permission: Permission;
    target_type: string;
    target_id: number;
};
