import { cn } from "@/lib/utils/common";
import { ChevronDown } from "lucide-react";
import { ReactNode, SelectHTMLAttributes } from "react";
import { Icon } from "./icon";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    children: ReactNode;
    className?: string;
}

const Select = ({ children, className, ...props }: SelectProps) => {
    return (
        <div className="relative w-full">
            <select
                className={cn('appearance-none h-7 w-full pr-8 min-w-0 rounded-xs border bg-white px-2 py-1 select-none  text-xs shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50',
                    'focus-visible:ring-[1px]',
                    className,
                )}

                {...props}
            >
                {children}
            </select>
            <Icon className="absolute top-1.5 right-2" iconNode={ChevronDown} />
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