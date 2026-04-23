import axios from 'axios';

// Ensure we connect to port 8080 where the backend is
const HOST_IP = window.location.hostname;
const API_BASE_URL = `http://${HOST_IP}:8080/api`;

export const login = async (credentials: any) => {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
    return response.data;
};

export const register = async (userData: any) => {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
    return response.data;
};

export const getUsers = async () => {
    const response = await axios.get(`${API_BASE_URL}/admin/users`);
    return response.data;
};

export const deleteUser = async (id: number) => {
    await axios.delete(`${API_BASE_URL}/admin/users/${id}`);
};

export const getDocuments = async () => {
    const response = await axios.get(`${API_BASE_URL}/documents`);
    return response.data;
};

export const createDocument = async (title: string) => {
    // Send as JSON object to match backend update
    const response = await axios.post(`${API_BASE_URL}/documents`, { title });
    return response.data;
};

export const getDocumentById = async (id: number) => {
    const response = await axios.get(`${API_BASE_URL}/documents/${id}`);
    return response.data;
};

export const addSlide = async (documentId: number) => {
    const response = await axios.post(`${API_BASE_URL}/documents/${documentId}/slides`);
    return response.data;
};
