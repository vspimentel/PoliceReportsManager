import { InputImage } from '@/types/components/images';
import { PageLink } from '@/types/components/pagination';
import { Log } from './log';
import { Permission, PermissionForm, TemporaryPermission } from './permission';
import { Role } from './role';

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
    status: boolean;
    created_at: string;
    updated_at: string;
    last_login: string;
    roles: Role[];
    permissions: Permission[];
    active_temporary_permissions: TemporaryPermission[];
    logs: Log[];
};

export type UserForm = {
    name: string;
    email: string;
    photo: InputImage | null;
    phone: string;
    ci: string;
    rank: string;
    unit: string;
    role: string;
    permissions: PermissionForm[];
};

export type PasswordForm = {
    password: string;
    password_confirmation: string;
};

export type UserRow = {
    id: number;
    name: string;
    email: string;
    photo: string | null;
    phone: string;
    ci: string;
    rank: string;
    status: boolean;
    last_login: string;
    role: string;
    unit: string;
};

export type UsersResponse = {
    data: UserRow[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    links: PageLink[];
};

export type UsersFilters = {
    prompt: string;
    roles: string[];
    units: string[];
    status: 'HABILITADO' | 'INHABILITADO' | 'AMBOS';
    page: number;
    sortBy: string;
    order: string;
};
