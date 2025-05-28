import { LucideProps } from "lucide-react";
import { ComponentType, useRef } from "react";
import Button from "./button";


interface FileButtonProps extends React.InputHTMLAttributes<HTMLInputElement> {
    icon?: ComponentType<LucideProps>;
}

export default function FileButton({ children, className, icon, ...props }: FileButtonProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleClick = () => {
        inputRef.current?.click();
    };

    return (
        <div>
            <input type="file" className="hidden" ref={inputRef} {...props} />
            <Button className={className} icon={icon} onClick={handleClick}>
                {children}
            </Button>
        </div>
    );
}