export interface DashboardStats {
  totalUsers: number;
  totalPharmacies: number;
  dailyDonations: number;
  pendingRequests: number;
  totalDonations: number;
  systemActivity: number;
}

export interface DailyDonationData {
  date: string;
  received: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
}


export interface TopMedication {
  name: string;
  donationCount: number;
  totalQuantity: number;
}

export interface SystemActivity {
  day: string;
  userRegistrations: number;
  pharmacyRegistrations: number;
  donations: number;
}

export interface PharmacyPerformance {
  id: number;
  name: string;
  totalDonationRequests: number;
  acceptedRequests: number;
  receivedRequests: number;
  rejectedRequests: number;
  pendingRequests: number;
  cancelledRequests: number;
  acceptedPercentage: number;
  receivedPercentage: number;
  rejectedPercentage: number;
  dispensedMedications: number;
  dispensedPercentage: number;
}