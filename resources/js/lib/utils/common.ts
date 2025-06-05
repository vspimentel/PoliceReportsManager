import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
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

export function formatDate(dateString: string) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-BO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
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

export function calculateAge(birthDate: string) {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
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
