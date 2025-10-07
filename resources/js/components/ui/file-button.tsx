import { LucideProps } from "lucide-react";
import { ComponentType, forwardRef, useImperativeHandle, useRef } from "react";
import Button from "./button";


interface FileButtonProps extends React.InputHTMLAttributes<HTMLInputElement> {
    icon?: ComponentType<LucideProps>;
}

export interface FileButtonRef {
    clear: () => void;
}

const FileButton = forwardRef<FileButtonRef, FileButtonProps>(({ children, className, icon, ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const disabled = props.disabled;

    const handleClick = () => {
        inputRef.current?.click();
    };

    const clear = () => {
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    }

    useImperativeHandle(ref, () => ({ clear }), []);

    return (
        <div>
            <input type="file" className="hidden" ref={inputRef} {...props} />
            <Button className={className} icon={icon} onClick={handleClick} disabled={disabled}>
                {children}
            </Button>
        </div>
    );
});

FileButton.displayName = 'FileButton';

export default FileButton;