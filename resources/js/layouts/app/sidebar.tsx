import { usePageContext } from '@/lib/hooks/use-page-context';
import { cn } from '@/lib/utils/common';
import { ReactNode } from 'react';

const Sidebar = ({ children }: { children: ReactNode }) => {
    const { scrollbarHidden } = usePageContext();
    return (
        <>
            <div className="w-2/9"></div>
            <div
                className={cn(
                    'bg-primary-500 border-primary-900 scrollbar-none fixed top-16 left-0 flex h-[calc(100vh-4rem)] flex-col gap-2 overflow-y-auto border-r p-4',
                    scrollbarHidden ? 'w-[calc(100vw*2/9-15px*2/9)]' : 'w-2/9',
                )}
            >
                {children}
            </div>
        </>
    );
};

export default Sidebar;
