import axios from 'axios';
import { type PharmacyMedication } from '../types/PharmacyMedication';

const API_URL = 'http://localhost:3000';

export const pharmacyMedicationService = {
  getAllPharmacyMedications: () =>
    axios.get<PharmacyMedication[]>(`${API_URL}/pharmacy-medications`),

  getMedicationsByPharmacyId: (pharmacyId: number) =>
    axios.get<PharmacyMedication[]>(
      `${API_URL}/pharmacy-medications/pharmacy/${pharmacyId}`
    ),

  addPharmacyMedication: (
    data: Omit<PharmacyMedication, 'id' | 'createdAt' | 'pharmacy'> & { pharmacyId: number }
  ) => axios.post<PharmacyMedication>(`${API_URL}/pharmacy-medications`, data),

  updatePharmacyMedication: (id: number, data: Partial<PharmacyMedication>) =>
    axios.put<PharmacyMedication>(`${API_URL}/pharmacy-medications/${id}`, data),

  deletePharmacyMedication: (id: number) =>
    axios.delete(`${API_URL}/pharmacy-medications/${id}`),

  updatePharmacyMedicationStatus: (id: number, status: string) =>
    axios.put<PharmacyMedication>(`${API_URL}/pharmacy-medications/${id}/status`, { status }),

  autoExpireMeds: (pharmacyId: number) =>
    axios.put(`${API_URL}/pharmacy-medications/auto-expire/${pharmacyId}`),

};
