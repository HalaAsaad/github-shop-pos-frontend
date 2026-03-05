import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Payment as PaymentIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
  Receipt as ReceiptIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { paymentService } from "../services/authService";
import Navbar from "../components/Navbar";

function AdminPaymentPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [payments, setPayments] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [openApproveDialog, setOpenApproveDialog] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [openSettingsDialog, setOpenSettingsDialog] = useState(false);
  const [openReceiptDialog, setOpenReceiptDialog] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [settingsData, setSettingsData] = useState({
    monthlyAmount: "",
    currency: "",
    dueDay: "",
  });

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [paymentsData, subscriptionData] = await Promise.all([
        paymentService.getAllPayments(
          statusFilter ? { status: statusFilter } : {}
        ),
        paymentService.getSubscriptionSettings(),
      ]);
      setPayments(paymentsData);
      setSubscription(subscriptionData);
      setSettingsData({
        monthlyAmount: subscriptionData?.monthlyAmount?.toString() || "",
        currency: subscriptionData?.currency || "USD",
        dueDay: subscriptionData?.dueDay?.toString() || "1",
      });
    } catch (err) {
      setError(t("payments.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenApproveDialog = (payment) => {
    setSelectedPayment(payment);
    setOpenApproveDialog(true);
  };

  const handleCloseApproveDialog = () => {
    setOpenApproveDialog(false);
    setSelectedPayment(null);
  };

  const handleOpenRejectDialog = (payment) => {
    setSelectedPayment(payment);
    setRejectionReason("");
    setOpenRejectDialog(true);
  };

  const handleCloseRejectDialog = () => {
    setOpenRejectDialog(false);
    setSelectedPayment(null);
    setRejectionReason("");
  };

  const handleOpenSettingsDialog = () => {
    setOpenSettingsDialog(true);
  };

  const handleCloseSettingsDialog = () => {
    setOpenSettingsDialog(false);
  };

  const handleOpenReceiptDialog = (payment) => {
    setSelectedPayment(payment);
    setOpenReceiptDialog(true);
  };

  const handleCloseReceiptDialog = () => {
    setOpenReceiptDialog(false);
    setSelectedPayment(null);
  };

  const handleApprovePayment = async () => {
    try {
      await paymentService.approvePayment(selectedPayment.id);
      setSuccess(t("payments.paymentApproved"));
      handleCloseApproveDialog();
      loadData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || t("payments.actionFailed"));
    }
  };

  const handleRejectPayment = async () => {
    if (!rejectionReason.trim()) {
      setError(t("payments.rejectionReasonRequired"));
      return;
    }
    try {
      await paymentService.rejectPayment(selectedPayment.id, rejectionReason);
      setSuccess(t("payments.paymentRejected"));
      handleCloseRejectDialog();
      loadData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || t("payments.actionFailed"));
    }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      await paymentService.updateSubscriptionSettings({
        monthlyAmount: parseFloat(settingsData.monthlyAmount),
        currency: settingsData.currency,
        dueDay: parseInt(settingsData.dueDay),
      });
      setSuccess(t("payments.settingsUpdated"));
      handleCloseSettingsDialog();
      loadData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || t("payments.actionFailed"));
    }
  };

  const handleGeneratePayments = async () => {
    try {
      await paymentService.generateMonthlyPayments();
      setSuccess(t("payments.paymentsGenerated"));
      loadData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || t("payments.actionFailed"));
    }
  };

  const getStatusChip = (status) => {
    const config = {
      pending: {
        label: t("payments.pending"),
        color: "warning",
        icon: <PendingIcon />,
      },
      paid: { label: t("payments.paid"), color: "info", icon: <PaymentIcon /> },
      approved: {
        label: t("payments.approved"),
        color: "success",
        icon: <CheckCircleIcon />,
      },
      rejected: {
        label: t("payments.rejected"),
        color: "error",
        icon: <CancelIcon />,
      },
    };
    const { label, color, icon } = config[status] || config.pending;
    return (
      <Chip
        label={label}
        color={color}
        icon={icon}
        size="small"
        variant="filled"
      />
    );
  };

  const pendingCount = payments.filter((p) => p.status === "pending").length;

  return (
    <Box
      sx={{ flexGrow: 1, bgcolor: "background.default", minHeight: "100vh" }}
    >
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="h5" component="h1" gutterBottom>
                {t("payments.adminTitle")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("payments.manageSubscriptions")}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<SettingsIcon />}
                onClick={handleOpenSettingsDialog}
              >
                {t("payments.settings")}
              </Button>
              <Button
                variant="contained"
                startIcon={<RefreshIcon />}
                onClick={handleGeneratePayments}
              >
                {t("payments.generatePayments")}
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ bgcolor: "primary.light" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Avatar
                    sx={{ bgcolor: "primary.main", width: 48, height: 48 }}
                  >
                    <PaymentIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" color="primary.contrastText">
                      {payments.length}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="primary.contrastText"
                      sx={{ opacity: 0.8 }}
                    >
                      {t("payments.totalPayments")}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ bgcolor: "warning.light" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Avatar
                    sx={{ bgcolor: "warning.main", width: 48, height: 48 }}
                  >
                    <PendingIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" color="warning.contrastText">
                      {pendingCount}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="warning.contrastText"
                      sx={{ opacity: 0.8 }}
                    >
                      {t("payments.pendingApproval")}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ bgcolor: "success.light" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Avatar
                    sx={{ bgcolor: "success.main", width: 48, height: 48 }}
                  >
                    <CheckCircleIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" color="success.contrastText">
                      {payments.filter((p) => p.status === "approved").length}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="success.contrastText"
                      sx={{ opacity: 0.8 }}
                    >
                      {t("payments.approved")}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ bgcolor: "error.light" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Avatar sx={{ bgcolor: "error.main", width: 48, height: 48 }}>
                    <CancelIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" color="error.contrastText">
                      {payments.filter((p) => p.status === "rejected").length}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="error.contrastText"
                      sx={{ opacity: 0.8 }}
                    >
                      {t("payments.rejected")}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 3 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        {/* Filter */}
        <Paper sx={{ mb: 3, p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>{t("payments.filterByStatus")}</InputLabel>
                <Select
                  value={statusFilter}
                  label={t("payments.filterByStatus")}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="">
                    <em>{t("payments.allStatuses")}</em>
                  </MenuItem>
                  <MenuItem value="pending">{t("payments.pending")}</MenuItem>
                  <MenuItem value="approved">{t("payments.approved")}</MenuItem>
                  <MenuItem value="rejected">{t("payments.rejected")}</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item size={{ xs: 12, sm: 6 }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => setStatusFilter("")}
              >
                {t("common.clear")}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Payments Table */}
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead sx={{ bgcolor: "primary.main" }}>
              <TableRow>
                <TableCell align="center" sx={{ color: "white" }}>
                  {t("payments.shop")}
                </TableCell>
                <TableCell align="center" sx={{ color: "white" }}>
                  {t("payments.owner")}
                </TableCell>
                <TableCell align="center" sx={{ color: "white" }}>
                  {t("payments.month")}
                </TableCell>
                <TableCell align="center" sx={{ color: "white" }}>
                  {t("payments.amount")}
                </TableCell>
                <TableCell align="center" sx={{ color: "white" }}>
                  {t("payments.dueDate")}
                </TableCell>
                <TableCell align="center" sx={{ color: "white" }}>
                  {t("payments.paidDate")}
                </TableCell>
                <TableCell align="center" sx={{ color: "white" }}>
                  {t("payments.status")}
                </TableCell>
                <TableCell align="center" sx={{ color: "white" }}>
                  {t("common.actions")}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id} hover>
                  <TableCell align="center">
                    <Typography variant="body2" fontWeight="medium">
                      {payment.shopName}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: "secondary.main",
                        }}
                      >
                        {payment.ownerName?.charAt(0)}
                      </Avatar>
                      <Typography variant="body2">
                        {payment.ownerName}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2">{payment.month}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" fontWeight="bold">
                      {payment.amount} {subscription?.currency}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    {new Date(payment.dueDate).toLocaleDateString(
                      i18n.language === "ar" ? "ar-EG" : "en-US"
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {payment.paidDate
                      ? new Date(payment.paidDate).toLocaleDateString(
                          i18n.language === "ar" ? "ar-EG" : "en-US"
                        )
                      : "-"}
                  </TableCell>
                  <TableCell align="center">
                    {getStatusChip(payment.status)}
                  </TableCell>
                  <TableCell align="center">
                    {payment.status === "pending" && payment.paidDate && (
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          gap: 0.5,
                        }}
                      >
                        <Button
                          size="small"
                          color="info"
                          variant="outlined"
                          startIcon={<ReceiptIcon />}
                          onClick={() => handleOpenReceiptDialog(payment)}
                        >
                          {t("payments.receipt")}
                        </Button>
                        <Button
                          size="small"
                          color="success"
                          variant="contained"
                          onClick={() => handleOpenApproveDialog(payment)}
                        >
                          {t("payments.approve")}
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          onClick={() => handleOpenRejectDialog(payment)}
                        >
                          {t("payments.reject")}
                        </Button>
                      </Box>
                    )}
                    {payment.status === "pending" && !payment.paidDate && (
                      <Typography variant="caption" color="text.secondary">
                        {t("payments.awaitingPayment")}
                      </Typography>
                    )}
                    {payment.status !== "pending" && payment.receiptImage && (
                      <Button
                        size="small"
                        color="info"
                        variant="outlined"
                        startIcon={<ReceiptIcon />}
                        onClick={() => handleOpenReceiptDialog(payment)}
                      >
                        {t("payments.viewReceipt")}
                      </Button>
                    )}
                    {payment.status !== "pending" && !payment.receiptImage && (
                      <Typography variant="caption" color="text.secondary">
                        -
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {payments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Box sx={{ py: 6 }}>
                      <Typography variant="h6" color="text.secondary">
                        {t("payments.noPayments")}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Approve Dialog */}
        <Dialog open={openApproveDialog} onClose={handleCloseApproveDialog}>
          <DialogTitle>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckCircleIcon color="success" />
              {t("payments.approvePayment")}
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2">
              {t("payments.approveConfirm", {
                shop: selectedPayment?.shopName,
                month: selectedPayment?.month,
                amount: selectedPayment?.amount,
              })}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseApproveDialog}>
              {t("common.cancel")}
            </Button>
            <Button
              onClick={handleApprovePayment}
              variant="contained"
              color="success"
            >
              {t("payments.approve")}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Reject Dialog */}
        <Dialog open={openRejectDialog} onClose={handleCloseRejectDialog}>
          <DialogTitle>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CancelIcon color="error" />
              {t("payments.rejectPayment")}
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {t("payments.rejectConfirm", {
                shop: selectedPayment?.shopName,
                month: selectedPayment?.month,
              })}
            </Typography>
            <TextField
              required
              fullWidth
              multiline
              rows={3}
              label={t("payments.rejectionReason")}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              error={!rejectionReason.trim()}
              helperText={
                !rejectionReason.trim()
                  ? t("payments.rejectionReasonRequired")
                  : ""
              }
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseRejectDialog}>
              {t("common.cancel")}
            </Button>
            <Button
              onClick={handleRejectPayment}
              variant="contained"
              color="error"
            >
              {t("payments.reject")}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Settings Dialog */}
        <Dialog open={openSettingsDialog} onClose={handleCloseSettingsDialog}>
          <form onSubmit={handleUpdateSettings}>
            <DialogTitle>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <SettingsIcon />
                {t("payments.subscriptionSettings")}
              </Box>
            </DialogTitle>
            <DialogContent>
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("payments.monthlyAmount")}
                type="number"
                value={settingsData.monthlyAmount}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    monthlyAmount: e.target.value,
                  })
                }
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("payments.currency")}
                value={settingsData.currency}
                onChange={(e) =>
                  setSettingsData({ ...settingsData, currency: e.target.value })
                }
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("payments.dueDay")}
                type="number"
                inputProps={{ min: 1, max: 31 }}
                value={settingsData.dueDay}
                onChange={(e) =>
                  setSettingsData({ ...settingsData, dueDay: e.target.value })
                }
                helperText={t("payments.dueDayHelper")}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseSettingsDialog}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant="contained">
                {t("common.save")}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* Receipt Dialog */}
        <Dialog
          open={openReceiptDialog}
          onClose={handleCloseReceiptDialog}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <ReceiptIcon color="info" />
              {t("payments.receipt")}
            </Box>
          </DialogTitle>
          <DialogContent
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "400px",
              bgcolor: "grey.100",
            }}
          >
            {selectedPayment?.receiptImage ? (
              <Box
                component="img"
                src={`/receipts/${selectedPayment.receiptImage}`}
                alt={t("payments.receipt")}
                sx={{
                  maxWidth: "100%",
                  maxHeight: "500px",
                  objectFit: "contain",
                }}
              />
            ) : (
              <Box sx={{ textAlign: "center" }}>
                <ReceiptIcon sx={{ fontSize: 80, color: "text.secondary" }} />
                <Typography variant="h6" color="text.secondary" sx={{ mt: 2 }}>
                  {t("payments.noReceiptImage")}
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Box sx={{ display: "flex", gap: 1, width: "100%", px: 2, pb: 2 }}>
              <Button
                onClick={handleCloseReceiptDialog}
                variant="outlined"
                fullWidth
              >
                {t("common.close")}
              </Button>
              {selectedPayment?.status === "pending" && selectedPayment?.receiptImage && (
                <>
                  <Button
                    onClick={() => {
                      handleCloseReceiptDialog();
                      handleOpenApproveDialog(selectedPayment);
                    }}
                    variant="contained"
                    color="success"
                    fullWidth
                  >
                    {t("payments.approve")}
                  </Button>
                  <Button
                    onClick={() => {
                      handleCloseReceiptDialog();
                      handleOpenRejectDialog(selectedPayment);
                    }}
                    variant="outlined"
                    color="error"
                    fullWidth
                  >
                    {t("payments.reject")}
                  </Button>
                </>
              )}
            </Box>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default AdminPaymentPage;
