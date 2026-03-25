const API_BASE = 'http://localhost:5001/api';

export const authAPI = {
    register: async (data) => {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },
    login: async (data) => {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },
};

export const schemesAPI = {
    getAllSectors: async (token) => {
        const res = await fetch(`${API_BASE}/schemes`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.json();
    },
    getSector: async (token, sector) => {
        const res = await fetch(`${API_BASE}/schemes/sector/${sector}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.json();
    },
};
