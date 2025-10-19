import { cn } from "@/lib/utils/common";
import { ChevronDown } from "lucide-react";
import { ReactNode, SelectHTMLAttributes, useRef } from "react";
import { Icon } from "./icon";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    children: ReactNode;
    className?: string;
    error?: boolean;
}

const Select = ({ children, className, error = false, ...props }: SelectProps) => {
    const selectRef = useRef<HTMLSelectElement>(null);

    return (
        <div className="relative w-full" onClick={() => selectRef.current?.focus()}>
            <select
                ref={selectRef}
                className={cn('appearance-none h-7 w-full min-w-0 rounded-xs border bg-white px-2 pr-7 py-1 select-none  text-xs shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50',
                    'focus-visible:ring-[1px]',
                    className,
                    error && 'border-red-500 focus-visible:ring-red-500'
                )}
                {...props}
            >
                {children}
            </select>
            <Icon className={cn("absolute pointer-events-none top-1.5 right-2", error && 'text-red-500')} iconNode={ChevronDown} />
        </div>
    );
}

const Option = ({ value, children }: { value: string, children: ReactNode }) => {
    return (
        <option value={value}>
            {children}
        </option>
    );
};

Select.Option = Option;

export default Select;