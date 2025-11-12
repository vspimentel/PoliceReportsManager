import { CurrencyRates } from '@/types/modules/reports/additional';
import { useQuery } from '@tanstack/react-query';
import { createContext, ReactNode, useState } from 'react';
import { getCurrentCurrencyRates } from '../utils/common';

export type PageContextType = {
    scrollbarHidden: boolean;
    setScrollbarHidden: (value: boolean) => void;
    showLoader: boolean;
    setShowLoader: (value: boolean) => void;
    loaderText: string;
    setLoaderText: (value: string) => void;
    currencyRates?: CurrencyRates;
};

export const PageContext = createContext<PageContextType | undefined>(undefined);

export const PageContextProvider = ({ children }: { children: ReactNode }) => {
    const [scrollbarHidden, setScrollbarHidden] = useState(false);

    const [showLoader, setShowLoader] = useState(false);
    const [loaderText, setLoaderText] = useState('Cargando...');

    const { data: rates } = useQuery<CurrencyRates>({
        queryKey: ['currency'],
        queryFn: async () => getCurrentCurrencyRates(),
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });

    return (
        <PageContext.Provider
            value={{
                scrollbarHidden,
                setScrollbarHidden,
                showLoader,
                setShowLoader,
                loaderText,
                setLoaderText,
                currencyRates: rates,
            }}
        >
            {children}
        </PageContext.Provider>
    );
};
