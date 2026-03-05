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
  Stepper,
  Step,
  StepLabel,
  StepContent,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Payment as PaymentIcon,
  Upload as UploadIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
  Receipt as ReceiptIcon,
  Info as InfoIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { paymentService, shopService } from "../services/authService";
import Navbar from "../components/Navbar";

function OwnerPaymentPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [openViewReceiptDialog, setOpenViewReceiptDialog] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [formData, setFormData] = useState({
    month: "",
    amount: "",
    notes: "",
    receiptImage: null,
    receiptPreview: null,
  });

  const shopId = user?.shopId;

  useEffect(() => {
    if (shopId) {
      loadData();
    }
  }, [shopId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [paymentsData, statsData, subscriptionData, shopData] =
        await Promise.all([
          paymentService.getOwnerPayments(shopId),
          paymentService.getOwnerPaymentStats(shopId),
          paymentService.getSubscriptionSettings(),
          shopService.getMyShop(),
        ]);
      setPayments(paymentsData);
      setStats(statsData);
      setSubscription(subscriptionData);
      setShop(shopData);
    } catch (err) {
      setError(t("payments.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenUploadDialog = () => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    setFormData({
      month: currentMonth,
      amount: subscription?.monthlyAmount?.toString() || "",
      notes: "",
      receiptImage: null,
      receiptPreview: null,
    });
    setOpenUploadDialog(true);
  };

  const handleCloseUploadDialog = () => {
    setOpenUploadDialog(false);
    setFormData({
      month: "",
      amount: "",
      notes: "",
      receiptImage: null,
      receiptPreview: null,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          receiptImage: file,
          receiptPreview: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();

    if (!formData.receiptImage) {
      setError(t("payments.receiptRequired"));
      return;
    }

    try {
      await paymentService.submitPayment(shopId, {
        month: formData.month,
        amount: parseFloat(formData.amount),
        notes: formData.notes,
        receiptImage: formData.receiptImage.name,
        paidDate: new Date().toISOString(),
      });
      handleCloseUploadDialog();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || t("payments.submitFailed"));
    }
  };

  const handleViewReceipt = (payment) => {
    setSelectedPayment(payment);
    setOpenViewReceiptDialog(true);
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
        sx={{ padding: "5px" }}
      />
    );
  };

  const getSteps = () => {
    return [
      t("payments.steps.due"),
      t("payments.steps.paid"),
      t("payments.steps.approved"),
    ];
  };

  const getStatusStep = (payment) => {
    switch (payment.status) {
      case "approved":
        return 2;
      case "paid":
        return 1;
      case "pending":
        return 1;
      case "rejected":
        return 1;
      default:
        return 0;
    }
  };

  if (!shopId) {
    return (
      <Box sx={{ flexGrow: 1 }}>
        <Navbar />
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
          <Alert severity="warning">{t("shops.noShop")}</Alert>
        </Container>
      </Box>
    );
  }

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
                {t("payments.title")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {shop?.name} - {t("payments.monthlySubscription")}
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<UploadIcon />}
              onClick={handleOpenUploadDialog}
              size="large"
            >
              {t("payments.uploadPayment")}
            </Button>
          </Box>
        </Paper>

        {/* Subscription Info */}
        <Card sx={{ mb: 3, bgcolor: "primary.light" }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56 }}>
                <InfoIcon />
              </Avatar>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" color="primary.contrastText">
                  {t("payments.subscriptionInfo")}
                </Typography>
                <Typography
                  variant="body2"
                  color="primary.contrastText"
                  sx={{ opacity: 0.8 }}
                >
                  {t("payments.monthlyAmount")}: {subscription?.monthlyAmount}{" "}
                  {subscription?.currency} | {t("payments.dueDay")}:{" "}
                  {subscription?.dueDay}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        {stats && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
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
                        {stats.approved}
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
                        {stats.pending}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="warning.contrastText"
                        sx={{ opacity: 0.8 }}
                      >
                        {t("payments.pending")}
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
                    <Avatar
                      sx={{ bgcolor: "error.main", width: 48, height: 48 }}
                    >
                      <CancelIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" color="error.contrastText">
                        {stats.rejected}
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
            <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ bgcolor: "info.light" }}>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar
                      sx={{ bgcolor: "info.main", width: 48, height: 48 }}
                    >
                      <PaymentIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" color="info.contrastText">
                        {stats.totalPaid}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="info.contrastText"
                        sx={{ opacity: 0.8 }}
                      >
                        {t("payments.totalPaid")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Payments Table/Cards */}
        {!isMobile ? (
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead sx={{ bgcolor: "primary.main" }}>
                <TableRow>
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
                    {t("payments.receipt")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("payments.notes")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id} hover>
                    <TableCell align="center">
                      <Typography variant="body2" fontWeight="medium">
                        {payment.month}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {payment.shopName}
                      </Typography>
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
                    <TableCell>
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
                      {payment.receiptImage && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<ReceiptIcon sx={{ marginLeft: "5px" }} />}
                          onClick={() => handleViewReceipt(payment)}
                        >
                          {t("common.view")}
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                        sx={{ maxWidth: 200 }}
                      >
                        {payment.notes || "-"}
                      </Typography>
                      {payment.rejectionReason && (
                        <Typography
                          variant="caption"
                          color="error"
                          sx={{ display: "block", mt: 0.5 }}
                        >
                          {t("payments.rejectionReason")}:{" "}
                          {payment.rejectionReason}
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {payments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Box sx={{ py: 6 }}>
                        <Typography
                          variant="h6"
                          color="text.secondary"
                          gutterBottom
                        >
                          {t("payments.noPayments")}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Grid container spacing={2}>
            {payments.map((payment) => (
              <Grid item size={{ xs: 12 }} key={payment.id}>
                <Card>
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 2,
                      }}
                    >
                      <Box>
                        <Typography variant="h6">{payment.month}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {payment.shopName}
                        </Typography>
                      </Box>
                      {getStatusChip(payment.status)}
                    </Box>

                    <Grid container spacing={1} sx={{ mb: 2 }}>
                      <Grid item size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary">
                          {t("payments.amount")}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {payment.amount} {subscription?.currency}
                        </Typography>
                      </Grid>
                      <Grid item size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary">
                          {t("payments.dueDate")}
                        </Typography>
                        <Typography variant="body2">
                          {new Date(payment.dueDate).toLocaleDateString()}
                        </Typography>
                      </Grid>
                    </Grid>

                    {payment.rejectionReason && (
                      <Alert
                        severity="error"
                        sx={{ mb: 2, fontSize: "0.75rem" }}
                      >
                        {t("payments.rejectionReason")}:{" "}
                        {payment.rejectionReason}
                      </Alert>
                    )}

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                        sx={{ maxWidth: "60%" }}
                      >
                        {payment.notes || "-"}
                      </Typography>
                      {payment.receiptImage && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<ReceiptIcon />}
                          onClick={() => handleViewReceipt(payment)}
                        >
                          {t("common.view")}
                        </Button>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {payments.length === 0 && (
              <Grid item size={{ xs: 12 }}>
                <Paper sx={{ p: 6, textAlign: "center" }}>
                  <Typography variant="h6" color="text.secondary">
                    {t("payments.noPayments")}
                  </Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        )}

        {/* Upload Payment Dialog */}
        <Dialog
          open={openUploadDialog}
          onClose={handleCloseUploadDialog}
          maxWidth="sm"
          fullWidth
        >
          <form onSubmit={handleSubmitPayment}>
            <DialogTitle>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <UploadIcon />
                {t("payments.uploadPayment")}
              </Box>
            </DialogTitle>
            <DialogContent>
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("payments.month")}
                type="month"
                value={formData.month}
                onChange={(e) =>
                  setFormData({ ...formData, month: e.target.value })
                }
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("payments.amount")}
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                InputProps={{ endAdornment: subscription?.currency || "USD" }}
              />
              <TextField
                margin="normal"
                fullWidth
                label={t("payments.notes")}
                multiline
                rows={2}
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
              <Box sx={{ mt: 2, mb: 2 }}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<UploadIcon />}
                  fullWidth
                >
                  {t("payments.uploadReceipt")}
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </Button>
                {formData.receiptPreview && (
                  <Box sx={{ mt: 2, textAlign: "center" }}>
                    <img
                      src={formData.receiptPreview}
                      alt="Receipt preview"
                      style={{
                        maxWidth: "100%",
                        maxHeight: 200,
                        borderRadius: 8,
                      }}
                    />
                  </Box>
                )}
              </Box>
              <Alert severity="info" sx={{ mt: 2 }}>
                {t("payments.paymentInfo")}
              </Alert>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseUploadDialog}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant="contained">
                {t("payments.submitPayment")}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* View Receipt Dialog */}
        <Dialog
          open={openViewReceiptDialog}
          onClose={() => setOpenViewReceiptDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <ReceiptIcon />
              {t("payments.receipt")} - {selectedPayment?.month}
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedPayment && (
              <Box>
                <Box sx={{ mb: 2 }}>
                  <img
                    src="/placeholder-receipt.jpg"
                    alt="Receipt"
                    style={{ width: "100%", borderRadius: 8 }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 1 }}
                  >
                    {t("payments.receiptFileName")}:{" "}
                    {selectedPayment.receiptImage}
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item size={{ xs: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      {t("payments.status")}
                    </Typography>
                    {getStatusChip(selectedPayment.status)}
                  </Grid>
                  <Grid item size={{ xs: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      {t("payments.amount")}
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {selectedPayment.amount} {subscription?.currency}
                    </Typography>
                  </Grid>
                  {selectedPayment.rejectionReason && (
                    <Grid item size={{ xs: 12 }}>
                      <Alert severity="error">
                        {t("payments.rejectionReason")}:{" "}
                        {selectedPayment.rejectionReason}
                      </Alert>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenViewReceiptDialog(false)}>
              {t("common.close")}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default OwnerPaymentPage;
