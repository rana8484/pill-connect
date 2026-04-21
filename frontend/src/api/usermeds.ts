import axios from 'axios';
import {type CreateMedicationPayload, type UserMedication } from '../types/UserMedication';

const API_URL = 'http://localhost:3000';

export const medicationService = {
  getUserMedications: () => 
    axios.get<UserMedication[]>(`${API_URL}/user-medications`),

  addMedication: (data: CreateMedicationPayload) =>
    axios.post<UserMedication>(`${API_URL}/user-medications`, data),
  
  updateMedication: (id: number, data: Partial<UserMedication>) =>
    axios.put<UserMedication>(`${API_URL}/user-medications/${id}`, data),
  
  deleteMedication: (id: number) =>
    axios.delete(`${API_URL}/user-medications/${id}`),
  
  donateMedication: (id: number) =>
    axios.put(`${API_URL}/user-medications/${id}/donate`),

  getMedicationsByUser: (userId: number) =>
    axios.get<UserMedication[]>(`${API_URL}/user-medications/user/${userId}`),

  updateStatus: (id: number, status: string) =>
    axios.put(`${API_URL}/user-medications/${id}`, { status }),

  getActiveAndAvailableByUser: (userId: number) =>
    axios.get<UserMedication[]>(`${API_URL}/user-medications/available/user/${userId}`),

  confirmDonation: (id: number) =>
    axios.put(`${API_URL}/user-medications/${id}/confirm-donation`),

  cancelDonation: (id: number) =>
    axios.put(`${API_URL}/user-medications/${id}/cancel-donation`),
};