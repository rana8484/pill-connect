import axios from 'axios';
import { store } from '../redux/app/store';

const API_URL = 'http://localhost:3000';

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const state = store.getState();
  const token = state.auth.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const postGraphQL = async (query: string, variables?: any) => {
  const payload: any = { query };
  if (variables && Object.keys(variables).length > 0) {
    payload.variables = variables;
  }
  const response = await axiosInstance.post('/graphql', payload);
  if (response.data.errors) {
    throw new Error(JSON.stringify(response.data.errors));
  }
  return response.data.data;
};

export const notificationApi = {
   getNotifications: async (userId?: number, pharmacyId?: number) => {
    const variables = {
      userId: userId ?? null,
      pharmacyId: pharmacyId ?? null,
    };

    const data = await postGraphQL(
      `
      query Notifications($userId: Int, $pharmacyId: Int) {
        notifications(userId: $userId, pharmacyId: $pharmacyId) {
          id
          title
          message
          status
          dismissed
          createdAt
          metadata
        }
      }
    `,
      variables
    );

    return data.notifications;
  },

  markAllAsRead: async (userId?: number, pharmacyId?: number) => {
    const variables = {
      userId: userId ?? null,
      pharmacyId: pharmacyId ?? null,
    };

    await postGraphQL(
      `
      mutation MarkAllNotificationsAsRead($userId: Int, $pharmacyId: Int) {
        markAllNotificationsAsRead(userId: $userId, pharmacyId: $pharmacyId)
      }
    `,
      variables
    );
  },

  markAsRead: async (id: number) => {
    const data = await postGraphQL(
      `
      mutation MarkNotificationAsRead($id: Int!) {
        markNotificationAsRead(id: $id) {
          id
          status
        }
      }
    `,
      { id }
    );

    return data.markNotificationAsRead;
  },

  dismissNotification: async (id: number) => {
    await postGraphQL(
      `
      mutation DismissNotification($id: Int!) {
        dismissNotification(id: $id)
      }
    `,
      { id }
    );
  },
};
