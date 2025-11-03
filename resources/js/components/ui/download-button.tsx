import { Download } from "lucide-react";
import Button from "./button";

const DownloadButton = ({ filepath, className, children }: { filepath: string; className?: string; children?: React.ReactNode }) => {
    return (
        <a href={filepath} download>
            <Button icon={Download} className={className}>
                {children}
            </Button>
        </a>
    );
}
export default DownloadButton;