import axios from 'axios';
import { API_URL } from '../constants';

export async function searchRecordsField(prompt: string, fields: string[], search: string[], route: string) {
    if (!prompt || !fields) return [];
    const res = await axios.get(`${API_URL}/${route}`, {
        params: {
            prompt: prompt.toUpperCase(),
            fields: fields,
            search: search,
        },
    });
    return res.data;
}
