import { useContext } from 'react';
import { GraphContext, GraphContextType } from '../contexts/graph-context';

export const useGraphContext = (): GraphContextType => {
    const context = useContext(GraphContext);

    if (!context) {
        throw new Error('The element must be used within the Graph ContextProvider');
    }

    return context;
};
