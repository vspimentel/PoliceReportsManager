import { type LucideProps } from 'lucide-react';
import { type ComponentType } from 'react';
import { twMerge } from 'tailwind-merge';

interface IconProps extends Omit<LucideProps, 'ref'> {
    iconNode: ComponentType<LucideProps>;
}

const Icon = ({ iconNode: IconComponent, className, ...props }: IconProps) => {
    return <IconComponent className={twMerge('h-4 w-4', className)} {...props} />;
}

export default Icon;
