import { useAuth } from '@/lib/hooks/use-auth';
import { ReactNode } from 'react';

interface CanDoProps {
    permission: string;
    unit?: string;
    children: ReactNode;
    fallback?: ReactNode;
}

const CanDo = ({ permission, unit, children, fallback }: CanDoProps) => {
    const { canDo, hasAnyPermissionTo } = useAuth();

    const hasAccess = unit ? canDo(permission, unit) : hasAnyPermissionTo(permission);

    return hasAccess ? <>{children}</> : <>{fallback}</>;
}
export default CanDo;