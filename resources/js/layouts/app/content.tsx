import { cn } from "@/lib/utils/common";
import { ReactNode } from "react";

const Content = ({ children, className }: { children: ReactNode; className?: string }) => {
    return <div className={cn(`min-h-screen relative w-7/9 bg-gray-100 p-8`, className)}>
        {children}
    </div>;
};

export default Content;
