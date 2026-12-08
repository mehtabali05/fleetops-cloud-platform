import { NotificationPageBase } from "@/components/notifications/notification-page-base.component";

export const CustomerNotificationsPage = () => {
  return (
    <NotificationPageBase 
      role="customer"
      title="My Notifications"
      subtitle="View your recent rental, service and payment updates"
    />
  );
};

export default CustomerNotificationsPage;