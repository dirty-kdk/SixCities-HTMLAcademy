import axios from 'axios';

export const createAPI = () => {
  const api = axios.create({
    baseURL: 'https://14.design.htmlacademy.pro/six-cities',
    timeout: 5000,
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');

    // Login credentials do not need a token; GET /login checks an existing token.
    const isLoginRequest = config.method?.toLowerCase() === 'post' && config.url?.endsWith('/login');
    if (token && !isLoginRequest) {
      config.headers['X-Token'] = token;
    }

    return config;
  });

  api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        localStorage.removeItem('token');
      }
      return Promise.reject(error);
    }
  );

  return api;
};
