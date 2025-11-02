import colorLib from '@kurkle/color';
import axios from 'axios';
import { type ClassValue, clsx } from 'clsx';
import { toast } from 'react-toastify';
import { twMerge } from 'tailwind-merge';
import { DAYS_MONTH } from '../constants';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(dateString: string) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-BO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date);
}

export function formatDateTime(dateString: string) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-BO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function formatDateLiteral(dateString: string) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-BO', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
    }).format(date);
}

export function formatDateTimeLiteral(dateString: string) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-BO', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function formatDateTimeIO(date: Date) {
    return date.toISOString().split('T').join(' ').slice(0, 19);
}

export function formatDateIO(date: Date) {
    return date.toISOString().split('T')[0];
}

export function formatTimeIO(date: Date) {
    return date.toTimeString().split(' ')[0].slice(0, 5);
}

export function calculateAge(birthDate: string, toDate?: string) {
    const birth = new Date(birthDate);
    const date = toDate ? new Date(toDate) : new Date();
    let age = date.getFullYear() - birth.getFullYear();
    const diff = date.getMonth() - birth.getMonth();
    if (diff < 0 || (diff === 0 && date.getDate() < birth.getDate())) age--;
    return age;
}

export function roundTimestamp(dateString: string) {
    const date = new Date(dateString);
    if (date.getSeconds() >= 55) date.setMinutes(date.getMinutes() + 1);
    date.setSeconds(0, 0);
    return date.getTime();
}

export function extractValueFromEvent(
    event: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement> | React.ChangeEvent<HTMLTextAreaElement>,
) {
    if (event.target.type === 'file') {
        const e = event as React.ChangeEvent<HTMLInputElement>;
        return e.target.files ? e.target.files[0] : null;
    }
    if (event.target.type === 'checkbox') {
        const e = event as React.ChangeEvent<HTMLInputElement>;
        return e.target.checked;
    }
    return event.target.value;
}

export function convertToParams(params: URLSearchParams, obj: any, prefix: string) {
    Object.entries(obj).forEach(([key, value]) => {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            convertToParams(params, value, `${prefix}[${key}]`);
        } else if (value !== null && value !== undefined && value !== '') {
            params.append(`${prefix}[${key}]`, value.toString());
        }
    });
    return params;
}

export function transparentize(value: string, opacity: number = 0.5): string {
    return colorLib(value)
        .alpha(1 - opacity)
        .rgbString();
}

export const getDaysInMonth = (year?: number | string, month?: number | string): number => {
    if (!year || !month) return 30;
    year = typeof year === 'string' ? parseInt(year) : year;
    month = typeof month === 'string' ? parseInt(month) : month;
    return month === 2 ? (year % 4 === 0 ? 29 : 28) : DAYS_MONTH[month - 1];
};

export async function getCurrentCurrencyRates() {
    const res = await axios.get(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/bob.json`);
    return res.data;
}

export const currencyNames: Record<string, string> = {
    BOB: 'BOLIVIANOS',
    USD: 'DÓLARES',
    EUR: 'EUROS',
    GBP: 'LIBRAS',
    PEN: 'SOLES',
    ARS: 'PESOS ARGENTINOS',
    BRL: 'REALES',
    CLP: 'PESOS CHILENOS',
    COP: 'PESOS COLOMBIANOS',
    PYG: 'GUARANÍES',
    UYU: 'PESOS URUGUAYOS',
    VES: 'BOLÍVARES',
    MXN: 'PESOS MEXICANOS',
};

export function countArrayWhere(array: any[], condition: (item: any) => boolean): number {
    return array.reduce((count, item) => (condition(item) ? count + 1 : count), 0);
}
export function sumArrayWhere(array: any[], condition: (item: any) => boolean, key: string): number {
    return array.reduce((sum, item) => (condition(item) ? sum + (parseFloat(item[key]) || 0) : sum), 0);
}

export function showToast(message: string, type: 'error' | 'success', options: any | null = null) {
    toast[type](
        message,
        options ?? {
            position: 'bottom-right',
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            progress: undefined,
            className: 'text-sm bg-white',
        },
    );
}
