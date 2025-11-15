import { useContext } from 'react';
import { GraphsContext, GraphsContextType } from '../contexts/graphs-context';

export const useGraphsContext = (): GraphsContextType => {
    const context = useContext(GraphsContext);

    if (!context) {
        throw new Error('The element must be used within the Graphs ContextProvider');
    }

    return context;
};
