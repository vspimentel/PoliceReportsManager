import { FELCCPropertyForm } from '@/types/modules/reports/additional';
import { v4 as getId } from 'uuid';

export function getFELCCPropertyForm(type: 'VEHÍCULOS' | 'INMUEBLES' | 'DIVISAS' | 'OTROS'): FELCCPropertyForm {
    switch (type) {
        case 'VEHÍCULOS':
        case 'OTROS':
        case 'INMUEBLES':
            return {
                id: getId(),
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
                id: getId(),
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
