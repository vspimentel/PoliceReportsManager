import { cn } from "@/lib/utils/common";

const Field = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    return (
        <div className={cn('flex gap-1 w-full', className)}>
            {children}
        </div>
    )
}

const Label = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    return (
        <div className={cn('px-3 py-2 bg-primary-500 font-inria text-sm flex items-center', className)}>
            {children}
        </div>
    );
}

const Value = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    return (
        <div className={cn('px-2 py-2 bg-gray-200 text-xs truncate items-center', className)}>
            {children}
        </div>
    );
}

Field.Label = Label;
Field.Value = Value;

export default Field;