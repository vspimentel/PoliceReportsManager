import { useAuth } from '@/lib/hooks/use-auth';
import { Person } from '@/types/modules/people/people';
import { AnyPivot } from '@/types/modules/people/pivots';
import { AnyComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import { User } from '@/types/modules/users/user';
import { ReactNode } from 'react';

interface CanAccessProps {
    permission: string;
    resource: Report<AnyComplement> | Person<AnyPivot> | User;
    children: ReactNode;
    fallback?: ReactNode;
}

const CanAccess = ({ permission, resource, children, fallback }: CanAccessProps) => {
    const { canAccess } = useAuth();

    const hasAccess = canAccess(permission, resource);

    return hasAccess ? <>{children}</> : <>{fallback}</>;
}


export default CanAccess;