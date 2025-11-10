import { cn } from "@/lib/utils/common";

const FieldCol = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="flex w-full flex-col gap-1">
            {children}
        </div>
    );
}

const Label = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    return (
        <div className={cn("bg-primary-500 font-inria w-full p-2 text-sm flex items-center", className)}>
            {children}
        </div>
    )
}

const Value = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    return (
        <div className={cn("bg-gray-200 p-2 text-xs flex items-center", className)}>
            {children}
        </div>
    )
}

FieldCol.Label = Label;
FieldCol.Value = Value;

export default FieldCol;

