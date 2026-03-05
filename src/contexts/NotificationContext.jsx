import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { paymentService } from "../services/authService";

const NotificationContext = createContext(null);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotification must be used within a NotificationProvider"
    );
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const { user, isOwner } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [paymentStats, setPaymentStats] = useState(null);

  useEffect(() => {
    if (user && isOwner()) {
      loadPaymentNotifications();
      // Check for notifications every 30 seconds
      const interval = setInterval(loadPaymentNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user, isOwner]);

  const loadPaymentNotifications = async () => {
    if (!user?.shopId) return;

    try {
      const stats = await paymentService.getOwnerPaymentStats(user.shopId);
      setPaymentStats(stats);

      const newNotifications = [];

      // Check for rejected payment
      if (stats.hasRejectedPayment) {
        const payments = await paymentService.getOwnerPayments(user.shopId);
        const rejectedPayment = payments.find((p) => p.status === "rejected");

        if (rejectedPayment) {
          newNotifications.push({
            id: `rejected-${rejectedPayment.id}`,
            type: "error",
            title: "payments.notifications.paymentRejected",
            message: "payments.notifications.rejectionMessage",
            rejectionReason: rejectedPayment.rejectionReason,
            month: rejectedPayment.month,
            action: {
              label: "payments.notifications.uploadAgain",
              onClick: () => (window.location.href = "/payments"),
            },
          });
        }
      }

      // Check for pending payment
      if (stats.hasPendingPayment) {
        newNotifications.push({
          id: "pending-payment",
          type: "warning",
          title: "payments.notifications.pendingPayment",
          message: "payments.notifications.pendingMessage",
          action: {
            label: "payments.notifications.goToPayments",
            onClick: () => (window.location.href = "/payments"),
          },
        });
      }

      // Check for due date (if no payment for current month)
      const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
      const hasCurrentMonthPayment =
        paymentStats && !stats.hasPendingPayment && !stats.hasRejectedPayment;

      if (!hasCurrentMonthPayment) {
        const settings = await paymentService.getSubscriptionSettings();
        const today = new Date();
        const dueDay = settings?.dueDay || 1;
        const isDueDate = today.getDate() >= dueDay;

        if (isDueDate) {
          newNotifications.push({
            id: "due-payment",
            type: "info",
            title: "payments.notifications.paymentDue",
            message: "payments.notifications.dueMessage",
            dueDay: dueDay,
            amount: settings?.monthlyAmount || 0,
            currency: settings?.currency || "USD",
            action: {
              label: "payments.notifications.uploadPayment",
              onClick: () => (window.location.href = "/payments"),
            },
          });
        }
      }

      setNotifications(newNotifications);
    } catch (error) {
      console.error("Failed to load payment notifications:", error);
    }
  };

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const value = {
    notifications,
    paymentStats,
    dismissNotification,
    refreshNotifications: loadPaymentNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
