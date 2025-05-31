import { cn } from "@/lib/utils/common";
import { ChevronDown, LucideProps } from "lucide-react";
import { ComponentType, ReactNode, SelectHTMLAttributes } from "react";
import { Icon } from "./icon";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    children: ReactNode;
    className?: string;
    onChangeSelected?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Select = ({ children, className, onChangeSelected, ...props }: SelectProps) => {
    return (
        <div className="relative w-full">
            <select
                className={cn('appearance-none h-7 w-full pr-8 min-w-0 rounded-xs border bg-white px-2 py-1 select-none  text-xs shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50',
                    'focus-visible:ring-[1px]',
                    className,
                )}
                onChange={(e) => {
                    const event = {
                        target: { name: e.target.name, value: e.target.value }
                    } as React.ChangeEvent<HTMLInputElement>;
                    if (onChangeSelected) onChangeSelected(event);
                }}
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