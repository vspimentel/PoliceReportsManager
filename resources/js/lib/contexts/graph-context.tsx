import { createContext, Dispatch, ReactNode, SetStateAction } from "react";

export type GraphContextType = {
    filterChanged: boolean;
    setFilterChanged: Dispatch<SetStateAction<boolean>>;
}

export const GraphContext = createContext<GraphContextType | undefined>(undefined);

export const GraphContextProvider = ({ children, filterChanged, setFilterChanged }: { children: ReactNode } & GraphContextType) => {
    return (
        <GraphContext.Provider value={{ filterChanged, setFilterChanged }}>
            {children}
        </GraphContext.Provider>
    );
};