import { type LucideProps } from 'lucide-react';
import React, { ComponentType } from 'react';
import { Input } from './input';
import { cn } from '@/lib/utils/common';

const InputLabel = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    return <div className={cn("flex flex-col gap-1", className)}>{children}</div>;
};

const Label = ({ htmlFor, children, className }: { htmlFor: string; children: React.ReactNode; className?: string }) => {
    return (
        <label htmlFor={htmlFor} className={cn('text-sm text-gray-700', className)}>
            {children}
        </label>
    );
};

const Field = ({ className, type, icon, error = false, ...props }: React.ComponentProps<'input'> & { icon?: ComponentType<LucideProps>, error?: boolean }) => {
    return <Input type={type} className={className} error={error} icon={icon} {...props} />;
};

InputLabel.Label = Label;
InputLabel.Field = Field;

export default InputLabel;
