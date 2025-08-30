import axios from 'axios';

const apiUrl = import.meta.env.VITE_API_URL;

const api = axios.create({baseURL: apiUrl});

const getRootNodes = () => api.get('/base-nodes');
const getSubNodes = (nodeId) => api.get(`/sub-nodes/${nodeId}`);
const createNode = (data) => api.post('/create', data);
const updateNode = (nodeId, data) => api.patch(`/update/${nodeId}`, data);
const deleteNode = (nodeId) => api.delete(`/delete/${nodeId}`);

export {
    getRootNodes, 
    getSubNodes, 
    createNode, 
    updateNode, 
    deleteNode
}; 