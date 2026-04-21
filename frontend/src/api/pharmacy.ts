import axios from 'axios';
import { type Pharmacy } from '../types/Pharmacy';

const API_URL = 'http://localhost:3000';

export const pharmacyService = {
  getAllPharmacies: () =>
    axios.get<Pharmacy[]>(`${API_URL}/pharmacies`),

  getPharmacyById: (id: number) =>
    axios.get<Pharmacy>(`${API_URL}/pharmacies/${id}`),

  createPharmacy: (data: Omit<Pharmacy, 'id' | 'createdAt' | 'medications'>) =>
    axios.post<Pharmacy>(`${API_URL}/pharmacies`, data),

  updatePharmacy: (id: number, data: Partial<Omit<Pharmacy, 'id' | 'createdAt'>>) =>
    axios.put<Pharmacy>(`${API_URL}/pharmacies/${id}`, data),

  deletePharmacy: (id: number) =>
    axios.delete(`${API_URL}/pharmacies/${id}`),

  getAvailableMedications: () =>
    axios.get<Pharmacy[]>(`${API_URL}/pharmacies/available-medications`),

  searchAvailableMedications: (name: string) =>
    axios.get<Pharmacy[]>(`${API_URL}/pharmacies/available-medications/search`, {
      params: { name },
    }),
};
