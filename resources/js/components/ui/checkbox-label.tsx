import { Checkbox } from './checkbox';
import { cn } from '@/lib/utils/common';

const CheckboxLabel = ({ children }: { children: React.ReactNode }) => {
    return <div className="flex items-center gap-2 select-none cursor-pointer">{children}</div>;
};

const Label = ({ htmlFor, children, className }: { htmlFor: string; children: React.ReactNode; className?: string }) => {
    return (
        <label htmlFor={htmlFor} className={cn('text-sm text-black cursor-pointer', className)}>
            {children}
        </label>
    );
};

const Box = ({ id, className, onChange, name, defaultValue, value }: { id?: string, defaultValue?: boolean, value?: boolean, className?: string, name?: string, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) => {
    return <Checkbox
        id={id}
        defaultChecked={defaultValue}
        checked={value}
        className={cn(className, 'cursor-pointer')}
        onCheckedChange={(checked) => {
            if (onChange) {
                const event = {
                    target: { name, checked, type: 'checkbox' }
                } as React.ChangeEvent<HTMLInputElement>
                onChange(event);
            }
        }}
    />;
};

CheckboxLabel.Label = Label;
CheckboxLabel.Box = Box;

export default CheckboxLabel;
