import axios, { AxiosError } from 'axios';
import { type CreateDonationRequestDto, type DonationRequest, type UserMedicationWithRequest } from '../types/DonationRequest';

const API_URL = 'http://localhost:3000';


interface ErrorResponse {
  message: string;
  error?: string;
  statusCode?: number;
}

export const donationRequestService = {
  getAllRequests: () =>
    axios.get<DonationRequest[]>(`${API_URL}/donation-requests`),

  getRequestsByPharmacy: (pharmacyId: number) =>
    axios.get<DonationRequest[]>(`${API_URL}/donation-requests/pharmacy/${pharmacyId}`),

  updateStatus: async (id: number, status: string) => {
    try {
      const response = await axios.put<DonationRequest>(
        `${API_URL}/donation-requests/${id}/status`, 
        { status }
      );
      return response;
    } catch (error) {
      const axiosError = error as AxiosError<ErrorResponse>;
      if (axiosError.response?.status === 403) {
        throw new Error(axiosError.response.data?.message || 'Donations are currently disabled');
      }
      throw error;
    }
  },

  createRequest: async (data: CreateDonationRequestDto) => {
    try {
      const response = await axios.post(`${API_URL}/donation-requests`, data);
      return response;
    } catch (error) {
      const axiosError = error as AxiosError<ErrorResponse>;
      if (axiosError.response?.status === 403) {
        throw new Error(axiosError.response.data?.message || 'Donations are currently disabled');
      }
      throw error;
    }
  },

  deleteRequest: (id: number) =>
    axios.delete(`${API_URL}/donation-requests/${id}`),

  getNewlyAcceptedByUser: (userId: number) =>
  axios.get<UserMedicationWithRequest[]>(`${API_URL}/donation-requests/user/${userId}/new-accepted`),
};
