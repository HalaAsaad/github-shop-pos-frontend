import { useTranslation } from "react-i18next";
import {
  Alert,
  AlertTitle,
  Collapse,
  IconButton,
  Box,
  Typography,
  Button,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { useNotification } from "../contexts/NotificationContext";

function NotificationBar() {
  const { t } = useTranslation();
  const { notifications, dismissNotification } = useNotification();

  if (notifications.length === 0) {
    return null;
  }

  return (
    <Box sx={{ width: "100%", mb: 2 }}>
      {notifications.map((notification) => (
        <Collapse key={notification.id} in={true} sx={{ mb: 1 }}>
          <Alert
            severity={notification.type}
            variant="filled"
            action={
              <IconButton
                aria-label="close"
                color="inherit"
                size="small"
                onClick={() => dismissNotification(notification.id)}
              >
                <CloseIcon fontSize="inherit" />
              </IconButton>
            }
            sx={{ width: "100%" }}
          >
            <AlertTitle sx={{ fontWeight: "bold", mb: 1 }}>
              {t(notification.title)}
            </AlertTitle>
            <Typography variant="body2" sx={{ mb: 1 }}>
              {t(notification.message)}
              {notification.rejectionReason && (
                <Box
                  component="span"
                  sx={{ display: "block", mt: 1, fontStyle: "italic" }}
                >
                  {t("payments.notifications.reason")}:{" "}
                  {notification.rejectionReason}
                </Box>
              )}
              {notification.dueDay && (
                <Box component="span" sx={{ display: "block", mt: 1 }}>
                  {t("payments.notifications.amount")}: {notification.amount}{" "}
                  {notification.currency}
                </Box>
              )}
            </Typography>
            {notification.action && (
              <Button
                color="inherit"
                size="small"
                onClick={notification.action.onClick}
                sx={{ mt: 1 }}
                variant="outlined"
              >
                {t(notification.action.label)}
              </Button>
            )}
          </Alert>
        </Collapse>
      ))}
    </Box>
  );
}

export default NotificationBar;
