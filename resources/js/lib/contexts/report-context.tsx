import { AnyComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { VisitOptions } from '@inertiajs/core';
import { SetDataAction } from '@inertiajs/react';
import { createContext, ReactNode } from 'react';

export type ReportContextType = {
    report: ReportForm<AnyComplementForm>;
    setReport: SetDataAction<ReportForm<AnyComplementForm>>;
    action: (url: string, options?: Omit<VisitOptions, 'data'>) => void;
    processing: boolean;
};

export const ReportContext = createContext<ReportContextType | undefined>(undefined);

export const ReportContextProvider = ({
    children,
    report,
    setReport,
    post,
    processing,
}: {
    children: ReactNode;
    report: ReportForm<AnyComplementForm>;
    setReport: SetDataAction<ReportForm<AnyComplementForm>>;
    post: (url: string, options?: Omit<VisitOptions, 'data'>) => void;
    processing: boolean;
}) => {
    return (
        <ReportContext.Provider
            value={{
                report,
                setReport,
                action: post,
                processing,
            }}
        >
            {children}
        </ReportContext.Provider>
    );
};
