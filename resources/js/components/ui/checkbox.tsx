import { cn } from '@/lib/utils/common';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { CheckIcon } from 'lucide-react';
import * as React from 'react';


const Checkbox = ({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) => {
    return (
        <CheckboxPrimitive.Root
            data-slot="checkbox"
            className={cn('border-primary-900 size-4 rounded-sm border bg-white shadow-xs outline-none disabled:opacity-50', className)}
            {...props}
        >
            <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="flex items-center justify-center text-current transition-none">
                <CheckIcon className="size-3.5" />
            </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
    );
}

export default Checkbox;