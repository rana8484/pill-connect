import type { Pharmacy } from "./Pharmacy";
import type { User } from "./User";

export interface SignupFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  userType: 'user' | 'pharmacy';
  dob?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export interface LoginFormData {
  email: string;
  password: string;
  role: 'user' | 'pharmacy';
  remember: boolean;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  message: string;
  data: User | Pharmacy;
  tokens: Tokens;
}

export interface SignUpResponse {
  message: string;
  data: User | Pharmacy;
  tokens: Tokens;
}

export interface GoogleSignupData {
  phone: string;
  dateOfBirth?: string;
  latitude?: number;
  longitude?: number;
}

export interface GoogleSignupResponse {
  message: string;
  data: User | Pharmacy;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

export interface LocationState {
  googleToken?: string;
  googleData?: {
    email: string;
    name: string;
  };
}

