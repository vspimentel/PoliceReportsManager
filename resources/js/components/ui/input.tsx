import * as React from 'react';
import { LucideProps } from 'lucide-react';
import { ComponentType } from 'react';
import { cn } from '@/lib/utils/common';
import Icon from './icon';

const Input = ({ className, inputClassname, type, icon, error = false, ...props }: React.ComponentProps<'input'> & { icon?: ComponentType<LucideProps>, inputClassname?: string, error?: boolean }) => {
    return (
        <div className={cn("relative w-full", className)}>
            <input
                type={type}
                data-slot="input"
                autoComplete='off'
                className={cn(
                    'h-7 w-full min-w-0 rounded-xs border bg-white p-2 text-xs shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-70',
                    'focus-visible:ring-[1px]',
                    inputClassname,
                    icon && 'pr-8',
                    error && 'border-red-500 focus-visible:ring-red-500 input-error'
                )}
                {...props}
                onWheel={(e) => e.currentTarget.blur()}
            />
            {icon &&
                <Icon
                    className={cn("absolute top-1.5 right-2", error && 'text-red-500')}
                    iconNode={icon}
                />}
        </div>
    );
}

export default Input;
