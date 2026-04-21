import type { Pharmacy } from "./Pharmacy";

export type ExpiryStatus = 'green' | 'orange' | 'red' | 'grey';

export interface PharmacyMedication {
  id: number;
  name: string;
  type: string;
  dose: string;
  expiryDate: string;
  quantity: number;
  status: PharmacyMedicationStatus;
  createdAt: string;
  pharmacy: Pharmacy;
}

export type PharmacyMedicationStatus = 'available' | 'dispensed' | 'expired';

export interface PharmacyMedicationFormData {
  name: string;
  type: string;
  dose: string;
  expiryDate: string;
  quantity: number;
}

export type MedicationType = 'Tablet' | 'Capsule' | 'Liquid' | 'Injection' | 'Cream' | 'Inhaler' | 'Other';
