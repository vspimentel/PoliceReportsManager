import { CurrencyRates } from '@/types/modules/reports/additional';
import { useQuery } from '@tanstack/react-query';
import { createContext, ReactNode, useContext, useState } from 'react';
import { getCurrentCurrencyRates } from '../utils/common';

export type PageContextType = {
    scrollbarHidden: boolean;
    setScrollbarHidden?: (value: boolean) => void;
    currencyRates?: CurrencyRates;
};

const PageContext = createContext<PageContextType | undefined>(undefined);

export const usePageContext = (): PageContextType => {
    const context = useContext(PageContext);

    if (!context) {
        throw new Error('The element must be used within the PageContextProvider');
    }

    return context;
};

export const PageContextProvider = ({ children }: { children: ReactNode }) => {
    const [scrollbarHidden, setScrollbarHidden] = useState(false);

    const { data: rates } = useQuery({
        queryKey: ['currency'],
        queryFn: async () => getCurrentCurrencyRates(),
    });

    return (
        <PageContext.Provider
            value={{
                scrollbarHidden,
                setScrollbarHidden,
                currencyRates: rates,
            }}
        >
            {children}
        </PageContext.Provider>
    );
};
