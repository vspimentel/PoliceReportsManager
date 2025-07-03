import { FELCCPropertyForm } from '@/types/modules/reports/additional';

export function getFELCCPropertyForm(type: 'VEHÍCULOS' | 'INMUEBLES' | 'DIVISAS' | 'OTROS'): FELCCPropertyForm {
    switch (type) {
        case 'VEHÍCULOS':
        case 'OTROS':
        case 'INMUEBLES':
            return {
                type: type,
                value: 0,
                description: '',
                plate: '',
                amount: null,
                car_type: '',
                currency: '',
            };
        case 'DIVISAS':
            return {
                type: type,
                value: 0,
                description: '',
                plate: '',
                amount: 0,
                car_type: '',
                currency: 'BOB',
            };
    }
}
