import { useAuth } from '@/lib/hooks/use-auth';
import { ReactNode } from 'react';

interface CanProps {
    permission: string;
    unit?: string;
    children: ReactNode;
}

const Can = ({ permission, unit, children }: CanProps) => {
    const { canDo, hasAnyPermissionTo } = useAuth();

    const hasAccess = unit ? canDo(permission, unit) : hasAnyPermissionTo(permission);

    return hasAccess ? <>{children}</> : null;
}

export default Can;