export const API_BASE_URL = 'http://127.0.0.1:5000';

export const getApiUrl = (path: string) => {
    return `${API_BASE_URL}${path}`;
};
