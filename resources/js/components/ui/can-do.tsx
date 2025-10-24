import { useAuth } from '@/lib/hooks/use-auth';
import { ReactNode } from 'react';

interface CanDoProps {
    permission: string;
    unit?: string;
    children: ReactNode;
}

const CanDo = ({ permission, unit, children }: CanDoProps) => {
    const { canDo, hasAnyPermissionTo } = useAuth();

    const hasAccess = unit ? canDo(permission, unit) : hasAnyPermissionTo(permission);

    return hasAccess ? <>{children}</> : null;
}
export default CanDo;