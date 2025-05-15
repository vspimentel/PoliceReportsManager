import { cn } from '@/lib/utils';
import { type LucideProps } from 'lucide-react';
import React, { ComponentType } from 'react';
import { Input } from './input';

const InputLabel = ({ children }: { children: React.ReactNode }) => {
    return <div className="flex flex-col gap-1">{children}</div>;
};

const Label = ({ htmlFor, children, className }: { htmlFor: string; children: React.ReactNode; className?: string }) => {
    return (
        <label htmlFor={htmlFor} className={cn('text-sm text-gray-700', className)}>
            {children}
        </label>
    );
};

const Field = ({ className, type, icon, ...props }: React.ComponentProps<'input'> & { icon?: ComponentType<LucideProps> }) => {
    return <Input type={type} className={className} icon={icon} {...props} />;
};

InputLabel.Label = Label;
InputLabel.Field = Field;

export default InputLabel;
