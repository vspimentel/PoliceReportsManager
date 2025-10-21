import { createContext, Dispatch, ReactNode, SetStateAction, useState } from "react";

type GraphsOptions = { id: string, max: number, distribution: string }

export type GraphsContextType = {
    scaleLimits: GraphsOptions[];
    setScaleLimits: Dispatch<SetStateAction<GraphsOptions[]>>;
}

export const GraphsContext = createContext<GraphsContextType | undefined>(undefined);

export const GraphsContextProvider = ({ children }: { children: ReactNode }) => {

    const [scaleLimits, setScaleLimits] = useState<GraphsOptions[]>([]);

    return (
        <GraphsContext.Provider value={{ scaleLimits, setScaleLimits }}>
            {children}
        </GraphsContext.Provider>
    );
};
