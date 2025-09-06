import { ReactNode, useContext } from "react";
import { PageContext } from "../app-layout";
import { cn } from "@/lib/utils/common";

const Sidebar = ({ children }: { children: ReactNode }) => {
    const context = useContext(PageContext);
    if (!context) {
        throw new Error('Sidebar must be used within AppLayout');
    }
    const { scrollbarHidden } = context;
    return (
        <div
            className={cn(
                'bg-primary-500 border-primary-900 scrollbar-none fixed top-16 left-0 flex h-[calc(100vh-4rem)] flex-col gap-2 overflow-y-auto border-r p-4',
                scrollbarHidden ? 'w-[calc(100vw*2/9-15px*2/9)]' : 'w-2/9',
            )}
        >
            {children}
        </div>
    );
};

export default Sidebar;