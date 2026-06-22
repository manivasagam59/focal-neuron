import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const getFullUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const cleanBase = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
};

const axiosInstance = axios.create({
  baseURL: BASE_URL,
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('study_board_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function apiFetch<T>(
  endpoint: string,
  options: AxiosRequestConfig = {}
): Promise<T> {
  try {
    const response = await axiosInstance(endpoint, options);
    return response.data;
  } catch (error: any) {
    if (error.response) {
      let message = 'API request failed';
      const detail = error.response.data?.detail;
      if (typeof detail === 'string') {
        message = detail;
      } else if (Array.isArray(detail)) {
        // FastAPI validation errors are a list of objects containing 'loc' and 'msg'
        message = detail
          .map((err: any) => {
            const path = err.loc ? err.loc.filter((l: any) => l !== 'body').join('.') : '';
            return `${path ? path + ': ' : ''}${err.msg}`;
          })
          .join(', ');
      } else if (detail && typeof detail === 'object') {
        message = JSON.stringify(detail);
      }
      throw new Error(message);
    }
    throw new Error(error.message || 'API request failed');
  }
}
