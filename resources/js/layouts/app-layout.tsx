import { cn, getCurrentCurrencyRates } from '@/lib/utils/common';
import { Head } from '@inertiajs/react';
import { useQuery } from '@tanstack/react-query';
import { createContext, ReactNode, useContext, useState } from 'react';
import Navbar from './app/navbar';
import { CurrencyRates } from '@/types/modules/reports/additional';

type PageContextType = {
    scrollbarHidden: boolean;
    setScrollbarHidden?: (value: boolean) => void;
    currencyRates?: CurrencyRates;
};

export const PageContext = createContext<PageContextType | undefined>(undefined);

const AppLayout = ({ children, title, page }: { children: ReactNode; title: string; page: string }) => {
    const [scrollbarHidden, setScrollbarHidden] = useState(false);

    const { data: rates } = useQuery({
        queryKey: ['currency'],
        queryFn: async () => getCurrentCurrencyRates(),
    });

    return (
        <>
            <PageContext.Provider value={{ scrollbarHidden, setScrollbarHidden, currencyRates: rates }}>
                <Head title={title} />
                <Navbar page={page} />
                <div className="flex w-full items-start pt-16">
                    <div className="w-2/9"></div>
                    {children}
                </div>
            </PageContext.Provider>
        </>
    );
};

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

const Content = ({ children }: { children: ReactNode }) => {
    return <div className="min-h-screen w-7/9 bg-gray-100 p-8">{children}</div>;
};

AppLayout.Content = Content;
AppLayout.Sidebar = Sidebar;

export default AppLayout;
