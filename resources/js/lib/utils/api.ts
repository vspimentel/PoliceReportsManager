import { Person, PersonForm } from '@/types/modules/people/people';
import { AnyPivot } from '@/types/modules/people/pivots';
import axios from 'axios';
import { API_URL } from './constants';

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

export async function getPersonByCI(ci: string) {
    const res = await axios.get(`${API_URL}/people/${ci}`);
    const data = res.data as Person<AnyPivot>;
    const person = {
        id: data.id,
        birthday: data.birthday,
        ci: data.ci,
        civil_status: data.civil_status,
        disability: data.disability,
        education: data.education,
        grade: data.grade,
        is_anonymous: data.is_anonymous,
        is_disabled: data.is_disabled,
        is_military: data.is_military,
        military_branch: data.military_branch,
        military_unit: data.military_unit,
        name: data.name,
        nationality: data.nationality,
        occupation: data.occupation,
        photo: data.photo
            ? {
                  filename: data.photo,
                  type: 'existing',
              }
            : null,
        sex: data.sex,
    } as PersonForm<AnyPivot>;
    return person;
}

export async function importExcel(data: FormData) {
    const res = await axios.post(route('reports.import'), data, {
        headers: { 'Content-Type': 'multipart/form-data' },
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
