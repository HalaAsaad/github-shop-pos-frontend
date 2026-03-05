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
  IconButton,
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
  useMediaQuery,
  useTheme,
  Avatar,
} from "@mui/material";
import {
  Visibility as ViewIcon,
  Receipt as ReceiptIcon,
  TrendingUp as TrendingIcon,
  AttachMoney as MoneyIcon,
  CreditCard as CardIcon,
  AccountBalanceWallet as WalletIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { saleService } from "../services/authService";
import Navbar from "../components/Navbar";

function SalesPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSale, setSelectedSale] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const shopId = user?.shopId;

  useEffect(() => {
    if (shopId) {
      loadSales();
    }
  }, [shopId, dateFrom, dateTo]);

  const loadSales = async () => {
    try {
      setLoading(true);
      const params = {};
      if (dateFrom) params.fromDate = new Date(dateFrom).toISOString();
      if (dateTo) params.toDate = new Date(dateTo).toISOString();

      const data = await saleService.getAllSales(shopId, params);
      setSales(data);
    } catch (err) {
      setError(t("sales.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleViewSale = async (sale) => {
    try {
      const saleDetails = await saleService.getSaleById(shopId, sale.id);
      setSelectedSale(saleDetails);
      setOpenDialog(true);
    } catch (err) {
      setError(t("sales.failedToLoad"));
    }
  };

  const totalRevenue = sales.reduce((sum, sale) => sum + (sale.total || 0), 0);
  const cashSales = sales.filter((s) => s.paymentMethod === "cash").length;
  const cardSales = sales.filter((s) => s.paymentMethod === "card").length;
  const creditSales = sales.filter((s) => s.paymentMethod === "credit").length;

  const getPaymentIcon = (method) => {
    switch (method) {
      case "cash":
        return <MoneyIcon />;
      case "card":
        return <CardIcon />;
      case "credit":
        return <WalletIcon />;
      default:
        return <ReceiptIcon />;
    }
  };

  const getPaymentColor = (method) => {
    switch (method) {
      case "cash":
        return "success";
      case "card":
        return "primary";
      case "credit":
        return "warning";
      default:
        return "default";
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
        {/* Header Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ bgcolor: "primary.light" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Avatar
                    sx={{ bgcolor: "primary.main", width: 56, height: 56 }}
                  >
                    <ReceiptIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" color="primary.contrastText">
                      {sales.length}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="primary.contrastText"
                      sx={{ opacity: 0.8 }}
                    >
                      {t("sales.totalOrders")}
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
                    sx={{ bgcolor: "success.main", width: 56, height: 56 }}
                  >
                    <TrendingIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" color="success.contrastText">
                      {totalRevenue.toFixed(2)}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="success.contrastText"
                      sx={{ opacity: 0.8 }}
                    >
                      {t("sales.total")}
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
                    sx={{ bgcolor: "warning.main", width: 56, height: 56 }}
                  >
                    <CardIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" color="warning.contrastText">
                      {cardSales}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="warning.contrastText"
                      sx={{ opacity: 0.8 }}
                    >
                      {t("sales.card")}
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
                  <Avatar sx={{ bgcolor: "info.main", width: 56, height: 56 }}>
                    <WalletIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" color="info.contrastText">
                      {creditSales}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="info.contrastText"
                      sx={{ opacity: 0.8 }}
                    >
                      {t("sales.credit")}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Date Filter */}
        <Paper sx={{ mb: 3, p: 2 }}>
          <Grid container spacing={2}>
            <Grid item size={{ xs: 12, sm: 5 }}>
              <TextField
                fullWidth
                type="date"
                label={t("sales.fromDate")}
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item size={{ xs: 12, sm: 5 }}>
              <TextField
                fullWidth
                type="date"
                label={t("sales.toDate")}
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item size={{ xs: 12, sm: 2 }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  setDateFrom("");
                  setDateTo("");
                }}
                sx={{ height: "100%" }}
              >
                {t("common.clear")}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Desktop Table View */}
        {!isMobile && (
          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: "primary.main" }}>
                <TableRow>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("sales.invoiceNumber")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("sales.saleDate")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("sales.seller")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("sales.items")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("sales.total")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("sales.paymentMethod")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sales.map((sale) => (
                  <TableRow
                    key={sale.id}
                    hover
                    sx={{ "&:hover": { bgcolor: "action.hover" } }}
                  >
                    <TableCell>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 1,
                        }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: "primary.main",
                            width: 40,
                            height: 40,
                          }}
                        >
                          <ReceiptIcon fontSize="small" />
                        </Avatar>
                        <Typography variant="body2" fontWeight="medium">
                          {sale.invoiceNumber || `#${sale.id}`}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        {new Date(sale.createdAt).toLocaleDateString(
                          i18n.language === "ar" ? "ar-EG" : "en-US"
                        )}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(sale.createdAt).toLocaleTimeString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {sale.sellerName && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",

                            gap: 0.5,
                          }}
                        >
                          <Avatar
                            sx={{
                              width: 32,
                              height: 32,
                              bgcolor: "secondary.main",
                            }}
                          >
                            {sale.sellerName.charAt(0)}
                          </Avatar>
                          <Typography variant="body2">
                            {sale.sellerName}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={sale.items?.length || 0}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        color="primary"
                      >
                        {sale.total?.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        icon={getPaymentIcon(sale.paymentMethod)}
                        label={t(`sales.${sale.paymentMethod}`)}
                        color={getPaymentColor(sale.paymentMethod)}
                        size="small"
                        variant="filled"
                        sx={{ padding: "5px" }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleViewSale(sale)}
                      >
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {sales.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Box sx={{ py: 6 }}>
                        <Typography
                          variant="h6"
                          color="text.secondary"
                          gutterBottom
                        >
                          {t("sales.noSales")}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Mobile Card View */}
        {isMobile && (
          <Grid container spacing={2}>
            {sales.map((sale) => (
              <Grid item size={{ xs: 12 }} key={sale.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: "flex", gap: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: "primary.main",
                          width: 56,
                          height: 56,
                          flexShrink: 0,
                        }}
                      >
                        <ReceiptIcon />
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                          }}
                        >
                          <Box>
                            <Typography variant="h6">
                              {sale.invoiceNumber || `#${sale.id}`}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {new Date(sale.createdAt).toLocaleDateString()}{" "}
                              {new Date(sale.createdAt).toLocaleTimeString()}
                            </Typography>
                          </Box>
                          <Chip
                            icon={getPaymentIcon(sale.paymentMethod)}
                            label={t(`sales.${sale.paymentMethod}`)}
                            color={getPaymentColor(sale.paymentMethod)}
                            size="small"
                          />
                        </Box>

                        {sale.sellerName && (
                          <Box
                            sx={{
                              mt: 1,
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                            }}
                          >
                            <Avatar
                              sx={{
                                width: 24,
                                height: 24,
                                bgcolor: "secondary.main",
                              }}
                            >
                              {sale.sellerName.charAt(0)}
                            </Avatar>
                            <Typography variant="body2">
                              {sale.sellerName}
                            </Typography>
                          </Box>
                        )}

                        <Box
                          sx={{
                            mt: 1,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {t("sales.items")}
                            </Typography>
                            <Typography variant="body2">
                              {sale.items?.length || 0}
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: "right" }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {t("sales.total")}
                            </Typography>
                            <Typography variant="h6" color="primary">
                              {sale.total?.toFixed(2)}
                            </Typography>
                          </Box>
                        </Box>

                        <Box
                          sx={{
                            mt: 2,
                            display: "flex",
                            justifyContent: "flex-end",
                          }}
                        >
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ViewIcon />}
                            onClick={() => handleViewSale(sale)}
                          >
                            {t("common.view")}
                          </Button>
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {sales.length === 0 && (
              <Grid item size={{ xs: 12 }}>
                <Paper sx={{ p: 6, textAlign: "center" }}>
                  <ReceiptIcon
                    sx={{
                      fontSize: 80,
                      color: "text.secondary",
                      opacity: 0.3,
                      mb: 2,
                    }}
                  />
                  <Typography variant="h6" color="text.secondary">
                    {t("sales.noSales")}
                  </Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        )}

        {/* Sale Details Dialog */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <ReceiptIcon />
              {t("sales.title")} -{" "}
              {selectedSale?.invoiceNumber || `#${selectedSale?.id}`}
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedSale && (
              <Box sx={{ mt: 2 }}>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item size={{ xs: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      {t("sales.saleDate")}
                    </Typography>
                    <Typography>
                      {new Date(selectedSale.createdAt).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item size={{ xs: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      {t("sales.paymentMethod")}
                    </Typography>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      {getPaymentIcon(selectedSale.paymentMethod)}
                      <Typography>
                        {t(`sales.${selectedSale.paymentMethod}`)}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t("products.name")}</TableCell>
                        <TableCell align="center">
                          {t("products.quantity")}
                        </TableCell>
                        <TableCell align="center">
                          {t("products.price")}
                        </TableCell>
                        <TableCell align="center">
                          {t("pos.lineTotal")}
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedSale.items?.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            {item.productName || item.product?.name}
                          </TableCell>
                          <TableCell align="center">{item.quantity}</TableCell>
                          <TableCell align="center">
                            {item.price?.toFixed(2)}
                          </TableCell>
                          <TableCell align="center">
                            {(item.quantity * item.price).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box
                  sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}
                >
                  <Box
                    sx={{
                      minWidth: 200,
                      bgcolor: "background.default",
                      p: 2,
                      borderRadius: 1,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <Typography variant="body2">
                        {t("sales.subtotal")}:
                      </Typography>
                      <Typography>
                        {selectedSale.subtotal?.toFixed(2)}
                      </Typography>
                    </Box>
                    {selectedSale.discount > 0 && (
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 1,
                        }}
                      >
                        <Typography variant="body2" color="error">
                          {t("sales.discount")}:
                        </Typography>
                        <Typography color="error">
                          -{selectedSale.discount?.toFixed(2)}
                        </Typography>
                      </Box>
                    )}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        borderTop: 1,
                        borderColor: "divider",
                        pt: 1,
                      }}
                    >
                      <Typography variant="h6">{t("sales.total")}:</Typography>
                      <Typography variant="h6" color="primary">
                        {selectedSale.total?.toFixed(2)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>
              {t("common.close")}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default SalesPage;
