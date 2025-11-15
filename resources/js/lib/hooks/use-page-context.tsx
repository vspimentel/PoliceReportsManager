import { useContext } from 'react';
import { PageContext, PageContextType } from '../contexts/page-context';

export const usePageContext = (): PageContextType => {
    const context = useContext(PageContext);

    if (!context) {
        throw new Error('The element must be used within the PageContextProvider');
    }

    return context;
};
