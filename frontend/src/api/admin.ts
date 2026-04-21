import axios from "axios";
import type { User } from "../types/User";
import type { Pharmacy } from "../types/Pharmacy";
import type { BackupListItem, BackupResult, RestoreResult } from "../types/admin";

const API_URL = "http://localhost:3000/graphql";

const getAuthToken = () => {
  return localStorage.getItem('accessToken');
};

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('Request headers:', config.headers);
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post('http://localhost:3000/auth/refresh', {
            refreshToken,
          }, {
            withCredentials: true
          });
          
          const { accessToken, refreshToken: newRefreshToken } = response.data;
          
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

interface BackupListResult {
  backups: BackupListItem[];
  total: number;
  lastBackup: string | null;
}

export const adminApi = {
  getUsers: async (): Promise<User[]> => {
    const query = `
      query GetUsers {
        adminGetUsers {
          id
          fullName
          email
          phone
          dateOfBirth
          role
          createdAt
          password  
        }
      }
    `;

    try {
      const res = await api.post('/', { query });
      
      console.log("GraphQL response:", res.data);
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data.adminGetUsers || [];
    } catch (error: any) {
      console.error("GraphQL error:", error);
      
      if (error.response?.status === 401) {
        localStorage.clear();
        window.location.href = '/login';
      }
      
      throw error;
    }
  },

  createUser: async (user: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: string;
    dateOfBirth?: string;
  }) => {
    const mutation = `
      mutation CreateUser(
        $fullName: String!,
        $email: String!,
        $password: String!,
        $role: String!,
        $phone: String!,
        $dateOfBirth: String
      ) {
        adminCreateUser(
          fullName: $fullName,
          email: $email,
          password: $password,
          role: $role,
          phone: $phone,
          dateOfBirth: $dateOfBirth
        ) {
          id
          fullName
          email
          phone
          role
        }
      }
    `;

    const variables = {
      fullName: user.fullName,
      email: user.email,
      password: user.password,
      role: user.role,
      phone: user.phone,
      dateOfBirth: user.dateOfBirth || null,
    };

    try {
      const res = await api.post('/', { query: mutation, variables });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data.adminCreateUser;
    } catch (error: any) {
      console.error("GraphQL mutation error:", error);
      throw error;
    }
  },
  
  updateUser: async (id: number, payload: any) => {
    const mutation = `
      mutation UpdateUser(
        $id: Int!,
        $fullName: String,
        $email: String,
        $phone: String,
        $dateOfBirth: String,
        $currentPassword: String,
        $newPassword: String
      ) {
        adminUpdateUser(
          id: $id,
          fullName: $fullName,
          email: $email,
          phone: $phone,
          dateOfBirth: $dateOfBirth,
          currentPassword: $currentPassword,
          newPassword: $newPassword
        ) {
          id
          fullName
          email
          phone
          role
          dateOfBirth
        }
      }
    `;

    const variables = {
      id,
      ...payload,
    };

    try {
      const res = await api.post('/', { query: mutation, variables });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data.adminUpdateUser;
    } catch (error: any) {
      console.error("GraphQL update error:", error);
      throw error;
    }
  },

  deleteUser: async (id: number) => {
    const mutation = `
      mutation DeleteUser($id: Int!) {
        adminDeleteUser(id: $id)
      }
    `;

    try {
      const res = await api.post('/', { 
        query: mutation, 
        variables: { id } 
      });
      
      console.log("Delete response:", res.data);
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data.adminDeleteUser;
    } catch (error: any) {
      console.error("GraphQL delete error:", error);
      
      if (error.response?.status === 401) {
        localStorage.clear();
        window.location.href = '/login';
      }
      
      throw error;
    }
  },

  getPharmacies: async (): Promise<Pharmacy[]> => {
    const query = `
      query GetPharmacies {
        adminGetPharmacies {
          id
          name
          email
          phone
          latitude
          longitude
          createdAt
          password 
        }
      }
    `;

    try {
      const res = await api.post('/', { query });
      
      console.log("GraphQL response for pharmacies:", res.data);
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data.adminGetPharmacies || [];
    } catch (error: any) {
      console.error("GraphQL error:", error);
      
      if (error.response?.status === 401) {
        localStorage.clear();
        window.location.href = '/login';
      }
      
      throw error;
    }
  },

  createPharmacy: async (pharmacy: {
    name: string;
    email: string;
    phone: string;
    password: string;
    latitude: number;
    longitude: number;
  }) => {
    const mutation = `
      mutation CreatePharmacy(
        $name: String!,
        $email: String!,
        $password: String!,
        $phone: String!,
        $latitude: Float!,
        $longitude: Float!
      ) {
        adminCreatePharmacy(
          name: $name,
          email: $email,
          password: $password,
          phone: $phone,
          latitude: $latitude,
          longitude: $longitude
        ) {
          id
          name
          email
          phone
          latitude
          longitude
        }
      }
    `;

    const variables = {
      name: pharmacy.name,
      email: pharmacy.email,
      password: pharmacy.password,
      phone: pharmacy.phone,
      latitude: pharmacy.latitude,
      longitude: pharmacy.longitude,
    };

    try {
      const res = await api.post('/', { query: mutation, variables });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data.adminCreatePharmacy;
    } catch (error: any) {
      console.error("GraphQL mutation error:", error);
      throw error;
    }
  },
  
  updatePharmacy: async (id: number, payload: any) => {
    const mutation = `
      mutation UpdatePharmacy(
        $id: Int!,
        $name: String,
        $email: String,
        $phone: String,
        $latitude: Float,
        $longitude: Float,
        $currentPassword: String,
        $newPassword: String
      ) {
        adminUpdatePharmacy(
          id: $id,
          name: $name,
          email: $email,
          phone: $phone,
          latitude: $latitude,
          longitude: $longitude,
          currentPassword: $currentPassword,
          newPassword: $newPassword
        ) {
          id
          name
          email
          phone
          latitude
          longitude
        }
      }
    `;

    const variables = {
      id,
      ...payload,
    };

    try {
      const res = await api.post('/', { query: mutation, variables });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data.adminUpdatePharmacy;
    } catch (error: any) {
      console.error("GraphQL update error:", error);
      throw error;
    }
  },

  deletePharmacy: async (id: number) => {
    const mutation = `
      mutation DeletePharmacy($id: Int!) {
        adminDeletePharmacy(id: $id)
      }
    `;

    try {
      const res = await api.post('/', { 
        query: mutation, 
        variables: { id } 
      });
      
      console.log("Delete pharmacy response:", res.data);
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data.adminDeletePharmacy;
    } catch (error: any) {
      console.error("GraphQL delete error:", error);
      
      if (error.response?.status === 401) {
        localStorage.clear();
        window.location.href = '/login';
      }
      
      throw error;
    }
  },

  getDashboardStats: async () => {
    const query = `
      query GetDashboardStats {
        adminDashboardStats {
          totalUsers
          totalPharmacies
          dailyDonations
          pendingRequests
        }
      }
    `;

    try {
      const res = await api.post('/', { query });
      return res.data.data.adminDashboardStats;
    } catch (error: any) {
      console.error("Error fetching dashboard stats:", error);
      throw error;
    }
  },

  getDailyDonations: async (days: number = 7) => {
    const query = `
      query GetDailyDonations($days: Int!) {
        adminDailyDonations(days: $days) {
          date
          received
          pending
          accepted
          rejected
          cancelled
        }
      }
    `;

    try {
      const res = await api.post('/', { 
        query, 
        variables: { days } 
      });
      return res.data.data.adminDailyDonations;
    } catch (error: any) {
      console.error("Error fetching daily donations:", error);
      throw error;
    }
  },

  getTopMedications: async (limit: number = 5) => {
    const query = `
      query GetTopMedications($limit: Int!) {
        adminTopMedications(limit: $limit) {
          name
          donationCount
          totalQuantity
        }
      }
    `;

    try {
      const res = await api.post('/', { 
        query, 
        variables: { limit } 
      });
      return res.data.data.adminTopMedications;
    } catch (error: any) {
      console.error("Error fetching top medications:", error);
      throw error;
    }
  },

  getPharmacyPerformance: async () => {
    const query = `
      query GetPharmacyPerformance {
        adminPharmacyPerformance {
          id
          name
          totalDonationRequests
          acceptedRequests
          receivedRequests
          rejectedRequests
          pendingRequests
          cancelledRequests
          acceptedPercentage
          receivedPercentage
          rejectedPercentage
          dispensedMedications
          dispensedPercentage
        }
      }
    `;

    try {
      const res = await api.post('/', { query });
      return res.data.data.adminPharmacyPerformance;
    } catch (error: any) {
      console.error("Error fetching pharmacy performance:", error);
      throw error;
    }
  },

  getSystemActivity: async (days: number = 30) => {
    const query = `
      query GetSystemActivity($days: Int!) {
        adminSystemActivity(days: $days) {
          day
          userRegistrations
          pharmacyRegistrations
          donations
        }
      }
    `;

    try {
      const res = await api.post('/', { 
        query, 
        variables: { days } 
      });
      return res.data.data.adminSystemActivity;
    } catch (error: any) {
      console.error("Error fetching system activity:", error);
      throw error;
    }
  },

  getAllMedications: async (search?: string) => {
    const query = `
      query GetAllMedications($search: String) {
        adminGetAllMedications(filter: { search: $search }) {
          id
          name
          type
          dose
          expiryDate
          quantity
          status
          source
          user {
            id
            fullName
            email
          }
          pharmacy {
            id
            name
            email
          }
          userId
          pharmacyId
          createdAt
          isExpired
          isDuplicate
          duplicateCount
        }
      }
    `;

    try {
      const res = await api.post('/', { 
        query, 
        variables: { 
          search: search || null
        } 
      });
      
      console.log("GraphQL response for medications:", res.data);
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return res.data.data?.adminGetAllMedications || [];
    } catch (error: any) {
      console.error("Error fetching medications:", error);
      throw error;
    }
  },

  getUserMedications: async (userId?: number) => {
    const query = `
      query GetUserMedications($userId: Int) {
        adminGetUserMedications(userId: $userId) {
          id
          name
          type
          dose
          expiryDate
          quantity
          status
          user {
            id
            fullName
            email
          }
          createdAt
          isExpired
        }
      }
    `;

    try {
      const res = await api.post('/', { 
        query, 
        variables: { userId } 
      });
      return res.data.data.adminGetUserMedications;
    } catch (error: any) {
      console.error("Error fetching user medications:", error);
      throw error;
    }
  },

  getPharmacyMedications: async (pharmacyId?: number) => {
    const query = `
      query GetPharmacyMedications($pharmacyId: Int) {
        adminGetPharmacyMedications(pharmacyId: $pharmacyId) {
          id
          name
          type
          dose
          expiryDate
          quantity
          status
          pharmacy {
            id
            name
            email
          }
          createdAt
          isExpired
        }
      }
    `;

    try {
      const res = await api.post('/', { 
        query, 
        variables: { pharmacyId } 
      });
      return res.data.data.adminGetPharmacyMedications;
    } catch (error: any) {
      console.error("Error fetching pharmacy medications:", error);
      throw error;
    }
  },

  getMedicationStatistics: async () => {
    const query = `
      query GetMedicationStatistics {
        adminGetMedicationStatistics {
          totalMedications
          userMedications
          pharmacyMedications
          expiredMedications
          donatedMedications
          dispensedMedications
          topMedications {
            name
            count
          }
        }
      }
    `;

    try {
      const res = await api.post('/', { query });
      return res.data.data.adminGetMedicationStatistics;
    } catch (error: any) {
      console.error("Error fetching medication statistics:", error);
      throw error;
    }
  },

  deleteMedication: async (id: number, source: 'user' | 'pharmacy', reason?: string) => {
    const mutation = `
      mutation DeleteMedication($input: DeleteMedicationInput!) {
        adminDeleteMedication(input: $input)
      }
    `;

    const variables = {
      input: { id, source, reason }
    };

    try {
      const res = await api.post('/', { query: mutation, variables });
      return res.data.data.adminDeleteMedication;
    } catch (error: any) {
      console.error("Error deleting medication:", error);
      throw error;
    }
  },

  batchDeleteMedications: async (ids: number[], source: 'user' | 'pharmacy', reason?: string) => {
    const mutation = `
      mutation BatchDeleteMedications($ids: [Int!]!, $source: String!, $reason: String) {
        adminBatchDeleteMedications(ids: $ids, source: $source, reason: $reason)
      }
    `;

    const variables = { ids, source, reason };

    try {
      const res = await api.post('/', { query: mutation, variables });
      return res.data.data.adminBatchDeleteMedications;
    } catch (error: any) {
      console.error("Error batch deleting medications:", error);
      throw error;
    }
  },

  getAllDonationRequests: async () => {
    const query = `
      query GetAllDonationRequests {
        adminGetAllDonationRequests {
          id
          status
          createdAt

          userName
          userEmail

          pharmacyName
          pharmacyEmail

          medicationName
          medicationType
          medicationDose
          medicationQuantity
          medicationExpiryDate
          medicationStatus
        }
      }
    `;

    try {
      console.log("Sending GraphQL query for donation requests");
        
      const res = await api.post('/', { 
        query,
        variables: {}
      });

      console.log("GraphQL response:", res.data);

      if (res.data.errors) {
        console.error("GraphQL errors:", res.data.errors);
        throw new Error(res.data.errors[0]?.message || "GraphQL query error");
      }

      const requests = res.data.data?.adminGetAllDonationRequests || [];
      console.log(`Returning ${requests.length} donation requests`);

      return requests;

    } catch (error) {
      console.error("GraphQL error:", error);
      throw error;
    }
  },

  getDonationRequestStats: async (days: number = 30) => {
    const query = `
      query GetDonationRequestStats($days: Int!) {
        adminGetDonationRequestStats(days: $days)
      }
    `;

    try {
      const res = await api.post('/', { query, variables: { days } });
      return JSON.parse(res.data.data.adminGetDonationRequestStats);
    } catch (error: any) {
      console.error("Error fetching donation stats:", error);
      throw error;
    }
  },

  updateDonationRequestStatus: async (
    id: number,
    status: string,
    adminNotes?: string,
    forceUpdate: boolean = false
  ) => {
    const mutation = `
      mutation UpdateDonationRequestStatus(
        $id: Int!
        $status: DonationStatus!
        $adminNotes: String
        $forceUpdate: Boolean
      ) {
        adminUpdateDonationRequestStatus(
          id: $id
          status: $status
          adminNotes: $adminNotes
          forceUpdate: $forceUpdate
        )
      }
    `;

    try {
      console.log("Sending GraphQL mutation with status:", status);
      
      const statusUpper = status.toUpperCase();
      
      console.log("Status being sent to GraphQL:", statusUpper);
      
      const res = await api.post('/', {
        query: mutation,
        variables: { 
          id, 
          status: statusUpper,
          adminNotes, 
          forceUpdate 
        }
      });

      console.log("Update status response:", res.data);

      if (res.data.errors) {
        console.error("GraphQL errors:", res.data.errors);
        
        if (res.data.errors[0]?.extensions?.code === 'BAD_USER_INPUT') {
          console.error("Validation error details:", res.data.errors[0].extensions);
        }
        
        throw new Error(res.data.errors[0]?.message || "Failed to update donation status");
      }

      const success = res.data.data?.adminUpdateDonationRequestStatus;
      
      if (typeof success === 'boolean') {
        return { success };
      } else {
        console.error("Unexpected response format:", res.data);
        return { success: false, message: "Invalid response format" };
      }
      
    } catch (error: any) {
      console.error("Error updating donation status:", error);
      
      if (error.response?.data) {
        console.error("Response data:", error.response.data);
      }
      
      throw error;
    }
},

  getDonationFlowAnalytics: async (period: string = 'month') => {
    const query = `
      query GetDonationFlowAnalytics($period: String!) {
        adminGetDonationFlowAnalytics(period: $period)
      }
    `;

    try {
      const res = await api.post('/', { query, variables: { period } });
      return JSON.parse(res.data.data.adminGetDonationFlowAnalytics);
    } catch (error: any) {
      console.error("Error fetching donation analytics:", error);
      throw error;
    }
  },

  getDonationConversionMetrics: async (days: number = 30) => {
    const query = `
      query GetDonationConversionMetrics($days: Int!) {
        adminGetDonationConversionMetrics(days: $days)
      }
    `;

    try {
      const res = await api.post('/', { query, variables: { days } });
      return JSON.parse(res.data.data.adminGetDonationConversionMetrics);
    } catch (error: any) {
      console.error("Error fetching conversion metrics:", error);
      throw error;
    }
  },

    sendAnnouncementNotification: async (data: {
  title: string;
  message: string;
  priority: string;
  target: 'all' | 'users' | 'pharmacies' | 'admins';
}) => {
  const mutation = `
    mutation SendAnnouncementNotification(
      $title: String!,
      $message: String!,
      $priority: String!,
      $target: String!
    ) {
      adminSendAnnouncementNotification(
        title: $title,
        message: $message,
        priority: $priority,
        target: $target
      )
    }
  `;

  const variables = {
    title: data.title,
    message: data.message,
    priority: data.priority,
    target: data.target,
  };

  try {
    const res = await api.post('/', { query: mutation, variables });
    
    console.log("Send announcement response:", res.data);
    
    if (res.data.errors) {
      console.error("GraphQL errors:", res.data.errors);
      throw new Error(res.data.errors[0].message);
    }
    
    return JSON.parse(res.data.data.adminSendAnnouncementNotification);
    
  } catch (error: any) {
    console.error("Error sending announcement notification:", error);
    
    if (error.response?.data) {
      console.error("Error response data:", error.response.data);
    }
    
    throw error;
  }
},

  sendEmailBroadcast: async (data: {
    subject: string;
    body: string;
    recipientType: 'all' | 'users' | 'pharmacies' | 'admins';
  }) => {
    const mutation = `
      mutation SendEmailBroadcast(
        $subject: String!,
        $body: String!,
        $recipientType: String!,
      ) {
        adminSendEmailBroadcast(
          subject: $subject,
          body: $body,
          recipientType: $recipientType,
        )
      }
    `;

    const variables = {
      subject: data.subject,
      body: data.body,
      recipientType: data.recipientType,
    };

    try {
      const res = await api.post('/', { query: mutation, variables });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return JSON.parse(res.data.data.adminSendEmailBroadcast);
    } catch (error: any) {
      console.error("Error sending email broadcast:", error);
      throw error;
    }
  },

  getSystemConfig: async () => {
    const query = `
      query GetSystemConfig {
        adminGetSystemConfig
      }
    `;

    try {
      const res = await api.post('/', { query });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return JSON.parse(res.data.data.adminGetSystemConfig);
    } catch (error: any) {
      console.error("Error loading system config:", error);
      return {
        maintenanceMode: false,
        allowNewRegistrations: true,
        allowDonations: true,
      };
    }
  },

  updateSystemConfig: async (config: any) => {
    const mutation = `
      mutation UpdateSystemConfig($config: String!) {
        adminUpdateSystemConfig(config: $config)
      }
    `;

    try {
      const res = await api.post('/', { 
        query: mutation, 
        variables: { 
          config: JSON.stringify(config) 
        } 
      });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      return JSON.parse(res.data.data.adminUpdateSystemConfig);
    } catch (error: any) {
      console.error("Error updating system config:", error);
      throw error;
    }
  },

  createBackup: async (): Promise<BackupResult> => {
    const mutation = `
      mutation CreateBackup {
        adminCreateBackup
      }
    `;

    try {
      const res = await api.post('/', { query: mutation });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      const result = JSON.parse(res.data.data.adminCreateBackup);
      return result;
    } catch (error: any) {
      console.error("Error creating backup:", error);
      throw error;
    }
  },

  restoreBackup: async (file: File): Promise<RestoreResult> => {
    return new Promise(async (resolve, reject) => {
      try {
        const reader = new FileReader();
        
        reader.onload = async (event) => {
          try {
            const backupData = event.target?.result as string;
            
            JSON.parse(backupData);
            
            const mutation = `
              mutation RestoreBackup($backupData: String!) {
                adminRestoreBackup(backupData: $backupData)
              }
            `;

            const res = await api.post('/', { 
              query: mutation, 
              variables: { backupData } 
            });
            
            if (res.data.errors) {
              throw new Error(res.data.errors[0].message);
            }
            
            const result = JSON.parse(res.data.data.adminRestoreBackup);
            resolve(result);
            
          } catch (error: any) {
            reject(error);
          }
        };
        
        reader.onerror = (error) => {
          reject(new Error('Failed to read backup file'));
        };
        
        reader.readAsText(file);
        
      } catch (error: any) {
        console.error("Error restoring backup:", error);
        reject(error);
      }
    });
  },

  getBackupList: async (): Promise<BackupListResult> => {
    const query = `
      query GetBackupList {
        adminGetBackupList
      }
    `;

    try {
      const res = await api.post('/', { query });
      
      if (res.data.errors) {
        throw new Error(res.data.errors[0].message);
      }
      
      const result = JSON.parse(res.data.data.adminGetBackupList);
      return result;
    } catch (error: any) {
      console.error("Error getting backup list:", error);
      return { backups: [], total: 0, lastBackup: null };
    }
  },
}