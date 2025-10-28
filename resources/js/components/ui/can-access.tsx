import { useAuth } from '@/lib/hooks/use-auth';
import { AnyPivot, Person } from '@/types/modules/people/people';
import { AnyComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import { ReactNode } from 'react';

interface CanAccessProps {
    permission: string;
    resource: Report<AnyComplement> | Person<AnyPivot>;
    children: ReactNode;
    fallback?: ReactNode;
}

const CanAccess = ({ permission, resource, children, fallback }: CanAccessProps) => {
    const { canAccess } = useAuth();

    const hasAccess = canAccess(permission, resource);

    return hasAccess ? <>{children}</> : <>{fallback}</>;
}


export default CanAccess;