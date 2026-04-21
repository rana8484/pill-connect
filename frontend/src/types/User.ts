import type { UserMedication } from "./UserMedication";

export interface CreateUserDto {
  fullName: string;
  email: string;
  password: string;
  role?: string;
  phone: string;
  dateOfBirth?: string;
}

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  password?: string;
  createdAt?: string | Date; 
}

export interface UpdateUserData {
  fullName?: string;
  email?: string;
  phone?: string;
}

export interface PasswordUpdateData {
  currentPassword: string;
  newPassword: string;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  dateOfBirth?: string;
  role: 'user' | 'admin';
  medications: UserMedication[];
  createdAt?: string | Date;
  refreshToken?: string;
  refreshTokenExpiry?: Date;
}

