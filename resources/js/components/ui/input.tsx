import * as React from 'react';

import { LucideProps } from 'lucide-react';
import { ComponentType } from 'react';
import { Icon } from './icon';
import { cn } from '@/lib/utils/common';

function Input({ className, inputClassname, type, icon, ...props }: React.ComponentProps<'input'> & { icon?: ComponentType<LucideProps>, inputClassname?: string }) {
    return (
        <div className={cn("relative w-full", className)}>
            <input
                type={type}
                data-slot="input"
                autoComplete='off'
                className={cn(
                    'h-7 w-full min-w-0 rounded-xs border bg-white p-2 text-xs shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50',
                    'focus-visible:ring-[1px]',
                    inputClassname,
                    icon && 'pr-8',
                )}
                {...props}
            />
            {icon && <Icon className="absolute top-1.5 right-2" iconNode={icon} />}
        </div>
    );
}

export { Input };
