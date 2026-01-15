import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Data endpoints
export const getFmVectors = () => api.get('/data/fm5');
export const getMmVectors4d = () => api.get('/data/mm4');
export const getMmVectors5d = () => api.get('/data/mm5');
export const getMdsCoords = (source = 'mm5_provided') =>
    api.get(`/data/mds2?source=${source}`);

// Transition matrix endpoints
export interface TransitionRequest {
    basis_ids: number[];
    pinv_method?: string;
    compare_to?: string;
}

export const computeTransition = (request: TransitionRequest) =>
    api.post('/transition/compute', request);

// Hyperplane endpoints
export interface LineConfig {
    c1: number[];
    ck: number[];
    k: number;
}

export interface HyperplaneRequest {
    line: LineConfig;
    pinv_method?: string;
    fit_method?: string;
    random_state?: number;
}

export const computeHyperplane = (request: HyperplaneRequest) =>
    api.post('/hyperplane/compute', request);

export default api;
