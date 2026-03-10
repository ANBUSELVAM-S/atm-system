import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Request interceptor to add tokens (if available)
api.interceptors.request.use(
  (config) => {
    // If routing to ATM endpoints, use x-atm-token, else x-auth-token
    const path = config.url || '';
    if (path.includes('/atm/')) {
      const atmToken = localStorage.getItem('atm_token');
      if (atmToken) {
        config.headers['x-atm-token'] = atmToken;
      }
    } else {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers['x-auth-token'] = token;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
