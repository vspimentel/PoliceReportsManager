export type FELCCProperty = {
    id: number;
    type: 'VEHÍCULOS' | 'INMUEBLES' | 'DIVISAS' | 'OTROS';
    value: number;
    amount: number;
    description: string;
    plate: string;
    car_type: string;
    currency: string;
};

export type FELCCPropertyForm = {
    id: number | string;
    type: 'VEHÍCULOS' | 'INMUEBLES' | 'DIVISAS' | 'OTROS';
    value?: number;
    description?: string;
    plate?: string;
    amount: number | null;
    car_type?: string;
    currency?: string;
};

export type CurrencyRates = {
    date: string;
    bob: {
        [key: string]: number;
    };
};
