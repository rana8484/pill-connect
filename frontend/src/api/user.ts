import axios from 'axios';
import { type User } from '../types/User';

const API_URL = 'http://localhost:3000';

export const userService = {
  getAllUsers: () => axios.get<User[]>(`${API_URL}/users`),

  getUserById: (id: number) => axios.get<User>(`${API_URL}/users/${id}`),

  createUser: (data: Omit<User, 'id' | 'createdAt'>) =>
    axios.post<User>(`${API_URL}/users`, data),

  updateUser: (id: number, data: Partial<Omit<User, 'id' | 'createdAt'>>) =>
    axios.put<User>(`${API_URL}/users/${id}`, data),

  deleteUser: (id: number) => axios.delete(`${API_URL}/users/${id}`)
};
