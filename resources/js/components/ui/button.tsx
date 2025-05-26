import { Icon } from '@/components/ui/icon';
import { LucideProps } from 'lucide-react';
import { ComponentType } from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    icon?: ComponentType<LucideProps>;
}

export default function Button({ children, className = '', icon, ...props }: ButtonProps) {
    return (
        <button
            className={twMerge("flex cursor-pointer transition-all px-2 py-1 duration-200 items-center justify-center gap-1 rounded-xs text-center text-sm drop-shadow-md select-none hover:drop-shadow-none", className)}
            {...props}
        >
            {icon && <Icon iconNode={icon} />}
            <div>{children}</div>
        </button>
    );
}
