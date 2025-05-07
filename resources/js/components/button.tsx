import { Icon } from '@/components-old/icon';
import { LucideProps } from 'lucide-react';
import { ComponentType } from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    icon: ComponentType<LucideProps>;
}

export default function Button({ children, className = '', icon, ...props }: ButtonProps) {
    return (
        <button
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-xs text-center text-sm drop-shadow-md hover:drop-shadow-none ${className}`}
            {...props}
        >
            <Icon iconNode={icon} />
            <div>{children}</div>
        </button>
    );
}
