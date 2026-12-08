import { NotificationPageBase } from "@/components/notifications/notification-page-base.component";

export const AdminNotificationsPage = () => (
  <NotificationPageBase 
    role="admin" 
    title="System Notifications" 
    subtitle="Global updates and administrative alerts" 
  />
);

export const ManagerNotificationsPage = () => (
  <NotificationPageBase 
    role="manager" 
    title="Branch Notifications" 
    subtitle="Activity and status updates for your branch" 
  />
);

export const TechnicianNotificationsPage = () => (
  <NotificationPageBase 
    role="technician" 
    title="Service Notifications" 
    subtitle="Updates on assigned jobs and part requests" 
  />
);
