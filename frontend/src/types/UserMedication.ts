import type { User } from "./User";

export type ExpiryStatus = 'green' | 'orange' | 'red' | 'grey';


export type MedicationStatus = 'active' | 'available_for_donation' | 'donated' | 'expired';


export interface UserMedication {
  id: number;
  name: string;
  type: string; 
  dose: string;
  expiryDate: string;
  quantity: number;
  status: MedicationStatus; 
  createdAt: Date;
  user: User;
}

export interface Medication {
  id: number;
  name: string;
  type: string;
  dose: string;
  expiryDate: string;
  quantity: number;
  status: MedicationStatus; 
}

export type CreateMedicationPayload = Omit<UserMedication, 'id' | 'createdAt' | 'user'> & { userId: number };

export interface MedicationFormData {
  name: string;
  type: string;
  dose: string;
  expiryDate: string;
  quantity: number;
}

export type MedicationType = 'Tablet' | 'Capsule' | 'Liquid' | 'Injection' | 'Cream' | 'Inhaler' | 'Other';
