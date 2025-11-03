import { PersonForm } from '@/types/modules/people/people';
import { AnyPivot } from '@/types/modules/people/pivots';
import axios from 'axios';
import { API_URL } from '../constants';

export async function searchRecordsField(prompt: string, fields: string[], search: string[], route: string, unit: string = 'all') {
    if (!prompt || !fields) return [];
    const res = await axios.get(`${API_URL}/${route}`, {
        params: {
            prompt: prompt.toUpperCase(),
            fields: fields,
            search: search,
            unit: unit,
        },
    });
    return res.data;
}

export async function getPersonByCI(ci: string): Promise<PersonForm<AnyPivot> | null> {
    if (!ci) return null;
    const res = await axios.get(`${API_URL}/people/${ci}`);
    if (!res.data.ci) return null;
    const person = {
        id: res.data.id,
        birthday: res.data.birthday,
        ci: res.data.ci,
        civil_status: res.data.civil_status,
        disability: res.data.disability,
        education: res.data.education,
        grade: res.data.grade,
        is_anonymous: res.data.is_anonymous,
        is_disabled: res.data.is_disabled,
        is_military: res.data.is_military,
        military_branch: res.data.military_branch,
        military_unit: res.data.military_unit,
        name: res.data.name,
        nationality: res.data.nationality,
        occupation: res.data.occupation,
        photo: res.data.photo
            ? {
                  filename: res.data.photo,
                  type: 'existing',
              }
            : null,
        sex: res.data.sex,
    } as PersonForm<AnyPivot>;
    return person;
}

export async function importExcel(data: FormData) {
    const res = await axios.post(route('reports.import'), data, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return res.data;
}

export async function getGraphStatisticsFilters(data: URLSearchParams) {
    const res = await axios.get(`${API_URL}/ranges`, { params: data });
    return res.data;
}

export async function getGraphStatistics(data: URLSearchParams) {
    const res = await axios.get(`${API_URL}/statistics`, { params: data });
    return res.data;
}
