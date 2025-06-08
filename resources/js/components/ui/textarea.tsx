import { cn } from "@/lib/utils/common";

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    error?: boolean;
}

const TextArea = ({ error, ...props }: TextAreaProps) => {
    return (
        <textarea
            className={cn("w-full resize-none rounded-sm border focus-visible:ring-[1px] bg-white p-2 text-sm shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50",
                error && "border-red-500 focus-visible:ring-red-500",
            )}
            {...props}
        />
    );
}

export default TextArea;