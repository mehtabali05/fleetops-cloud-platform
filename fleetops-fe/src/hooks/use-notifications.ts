import { useNotificationContext } from '../contexts/NotificationContext';

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'Rental' | 'Service' | 'Payment' | 'System';
  isUnread: boolean;
  createdAt: string;
}

export function useNotifications() {
  return useNotificationContext();
}
