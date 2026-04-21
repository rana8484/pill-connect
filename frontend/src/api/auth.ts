import axios from 'axios';
import type { LoginResponse, SignUpResponse, Tokens } from '../types/auth';
import { store } from '../redux/app/store';
import { logout, refreshToken, setTokens } from '../redux/features/authSlice';

const API_URL = 'http://localhost:3000';

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.accessToken;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const state = store.getState();
        const refreshTokenValue = state.auth.refreshToken;
        
        if (!refreshTokenValue) {
          store.dispatch(logout());
          return Promise.reject(error);
        }

        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken: refreshTokenValue,
        });
        
        const { accessToken, refreshToken: newRefreshToken } = response.data;
        
        store.dispatch(setTokens({ accessToken, refreshToken: newRefreshToken }));
        
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        store.dispatch(logout());
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export const authApi = {
  signup: (data: { role: 'user' | 'pharmacy'; [key: string]: any }) =>
    axiosInstance.post<SignUpResponse>('/auth/signup', data),

  login: (data: { email: string; password: string; role: 'user' | 'pharmacy' | 'admin' }) =>
    axiosInstance.post<LoginResponse>('/auth/login', data),

  googleLogin: (data: { token: string; role: 'user' | 'pharmacy' | 'admin' }) =>
    axiosInstance.post<LoginResponse>('/auth/google', data),

  googleSignup: (data: { 
    token: string; 
    role: 'user' | 'pharmacy';
    additionalData?: Record<string, any> 
  }) => axiosInstance.post<SignUpResponse>('/auth/google-signup', data),

  logout: (token: string) =>
    axiosInstance.post('/auth/logout', {}, {
      headers: { Authorization: `Bearer ${token}` }
    }),

  refreshToken: (refreshToken: string) =>
    axios.post<{ accessToken: string; refreshToken: string }>(
      `${API_URL}/auth/refresh`, 
      { refreshToken }
    ),

  forgotPassword: (data: { email: string; role: 'user' | 'pharmacy' }) =>
    axiosInstance.post('/auth/forgot-password', data),

  verifyOtp: (data: {
    email: string;
    role: 'user' | 'pharmacy';
    otp: string;
    newPassword: string;
  }) => axiosInstance.post('/auth/verify-otp', data),

};

export const signup = (data: { role: 'user' | 'pharmacy'; [key: string]: any }) =>
  axiosInstance.post<SignUpResponse>('/auth/signup', data);

export const login = (data: { email: string; password: string; role: 'user' | 'pharmacy' }) =>
  axiosInstance.post<LoginResponse>('/auth/login', data);

export const forgotPassword = (data: { email: string; role: 'user' | 'pharmacy' }) =>
  axiosInstance.post('/auth/forgot-password', data);

export const verifyOtp = (data: {
  email: string;
  role: 'user' | 'pharmacy';
  otp: string;
  newPassword: string;
}) => axiosInstance.post('/auth/verify-otp', data);

export default axiosInstance;

export const googleLogin = (data: { token: string; role: 'user' | 'pharmacy' | 'admin' }) =>
  axiosInstance.post<LoginResponse>('/auth/google', data);

export const googleSignup = (data: { 
  token: string; 
  role: 'user' | 'pharmacy';
  additionalData?: Record<string, any> 
}) => axiosInstance.post<SignUpResponse>('/auth/google-signup', data);


