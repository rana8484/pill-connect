export interface DonationRequest {
  id: number;
  userId: number;
  pharmacyId: number;
  userMedId: number;
  status: 'pending' | 'accepted' | 'rejected' | 'received' | 'cancelled';
}

export interface CreateDonationRequestDto {
  userId: number;
  pharmacyId: number;
  userMedicationId: number;
  status?: 'pending' | 'accepted' | 'rejected' | 'received' | 'cancelled'; 
}

export interface UserMedicationWithRequest {
  donationRequestId: number;
  userMedId: number;
  name: string;
  type: string;
  dose: string;
  quantity: number;
  expiryDate: string;
  status: 'active' | 'available_for_donation' | 'donated';
  pharmacyName: string;
}

export interface DonationRequestQL {
  id: number;
  status: string;
  createdAt?: string;

  userName: string;
  userEmail: string;

  pharmacyName: string;
  pharmacyEmail: string;

  medicationName: string;
  medicationType: string;
  medicationDose: string;
  medicationQuantity: number;
  medicationExpiryDate: string;
  medicationStatus: string;
}

export interface DonationStats {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  received: number;
  cancelled: number;
}

