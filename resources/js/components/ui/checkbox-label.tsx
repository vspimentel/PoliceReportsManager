import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Checkbox } from './checkbox';
import { cn } from '@/lib/utils/common';

const CheckboxLabel = ({ children }: { children: React.ReactNode }) => {
    return <div className="flex items-center gap-2">{children}</div>;
};

const Label = ({ htmlFor, children, className }: { htmlFor: string; children: React.ReactNode; className?: string }) => {
    return (
        <label htmlFor={htmlFor} className={cn('text-sm text-black', className)}>
            {children}
        </label>
    );
};

const Box = ({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) => {
    return <Checkbox className={className} {...props} />;
};

CheckboxLabel.Label = Label;
CheckboxLabel.Box = Box;

export default CheckboxLabel;
