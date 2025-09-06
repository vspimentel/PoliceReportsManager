import { getCurrentCurrencyRates } from '@/lib/utils/common';
import { Head } from '@inertiajs/react';
import { useQuery } from '@tanstack/react-query';
import { createContext, ReactNode, useState } from 'react';
import Navbar from './app/navbar';
import { CurrencyRates } from '@/types/modules/reports/additional';
import Content from './app/content';
import Sidebar from './app/sidebar';

export type PageContextType = {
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



AppLayout.Content = Content;
AppLayout.Sidebar = Sidebar;

export default AppLayout;
