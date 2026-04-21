import type { PharmacyMedication } from "./PharmacyMedication";

export interface Pharmacy {
  id: number;
  name: string;
  email: string;
  password?: string; 
  latitude: number;
  longitude: number;
  phone: string; 
  createdAt?: Date | string; 
  medications?: PharmacyMedication[];
  role?: 'pharmacy';
  refreshToken?: string;
  refreshTokenExpiry?: Date;
}

export interface CreatePharmacyDto {
  name: string;
  email: string;
  password: string;
  latitude: number;
  longitude: number;
  phone?: string;
}

export interface PasswordUpdateData {
  currentPassword: string;
  newPassword: string;
}

