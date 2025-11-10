import { type LucideProps } from 'lucide-react';
import React, { ComponentType } from 'react';
import { cn } from '@/lib/utils/common';
import Input from './input';

const InputLabel = ({ children, className, horizontal = false }: { children: React.ReactNode; className?: string; horizontal?: boolean }) => {
    return (
        <div className={cn("flex", horizontal ? "gap-1.5 items-center" : "flex-col gap-1", className)}>
            {children}
        </div>
    );
};

const Label = ({ htmlFor, children, className }: { htmlFor: string; children: React.ReactNode; className?: string }) => {
    return (
        <label htmlFor={htmlFor} className={cn('text-sm text-gray-700 whitespace-nowrap flex items-center', className)}>
            {children}
        </label>
    );
};

const Field = ({ className, inputClassName, type, icon, error = false, ...props }: React.ComponentProps<'input'> & { inputClassName?: string; icon?: ComponentType<LucideProps>, error?: boolean }) => {
    return (
        <Input type={type} className={className} inputClassname={inputClassName} error={error} icon={icon} {...props} />
    );
};

InputLabel.Label = Label;
InputLabel.Field = Field;

export default InputLabel;
