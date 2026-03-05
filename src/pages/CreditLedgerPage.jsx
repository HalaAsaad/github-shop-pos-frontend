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
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Avatar,
  Tabs,
  Tab,
  Divider,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Add as AddIcon,
  Payment as PaymentIcon,
  Receipt as ReceiptIcon,
  Search as SearchIcon,
  AccountBalance as AccountBalanceIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Print as PrintIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { customerService, creditLedgerService } from "../services/authService";
import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";

const ROWS_PER_PAGE = 10;

function CreditLedgerPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const shopId = user?.shopId;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [customers, setCustomers] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerStats, setCustomerStats] = useState(null);
  const [ledgerStats, setLedgerStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState(0);

  // Dialogs
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [statementDialogOpen, setStatementDialogOpen] = useState(false);

  // Payment form
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentMethod: "cash",
    notes: "",
  });

  // Customer form
  const [customerForm, setCustomerForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    creditLimit: "",
  });

  // Statement form
  const [statementForm, setStatementForm] = useState({
    fromDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    toDate: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    if (shopId) {
      loadData();
    }
  }, [shopId]);

  useEffect(() => {
    if (selectedCustomer) {
      loadCustomerLedger(selectedCustomer.id);
      loadCustomerStats(selectedCustomer.id);
    }
  }, [selectedCustomer]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [customersData, ledgerStatsData, outstandingDebts] =
        await Promise.all([
          customerService.getAllCustomers(shopId),
          creditLedgerService.getLedgerStats(shopId),
          creditLedgerService.getCustomerOutstandingDebts(shopId),
        ]);
      setCustomers(outstandingDebts);
      setLedgerStats(ledgerStatsData);
    } catch (err) {
      setError(t("customers.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const loadCustomerLedger = async (customerId) => {
    try {
      const entries = await creditLedgerService.getLedgerByCustomer(
        shopId,
        customerId
      );
      setLedgerEntries(entries);
    } catch (err) {
      console.error("Failed to load customer ledger");
    }
  };

  const loadCustomerStats = async (customerId) => {
    try {
      const stats = await customerService.getCustomerStats(shopId, customerId);
      setCustomerStats(stats);
    } catch (err) {
      console.error("Failed to load customer stats");
    }
  };

  const handleOpenCustomerDialog = (customer = null) => {
    if (customer) {
      setCustomerForm({
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        creditLimit: customer.creditLimit.toString(),
      });
    } else {
      setCustomerForm({
        name: "",
        phone: "",
        email: "",
        address: "",
        creditLimit: "10000",
      });
    }
    setCustomerDialogOpen(true);
  };

  const handleCloseCustomerDialog = () => {
    setCustomerDialogOpen(false);
    setCustomerForm({
      name: "",
      phone: "",
      email: "",
      address: "",
      creditLimit: "10000",
    });
  };

  const handleSaveCustomer = async () => {
    try {
      if (selectedCustomer) {
        await customerService.updateCustomer(shopId, selectedCustomer.id, {
          ...customerForm,
          creditLimit: parseFloat(customerForm.creditLimit),
        });
      } else {
        await customerService.createCustomer(shopId, {
          ...customerForm,
          creditLimit: parseFloat(customerForm.creditLimit),
        });
      }
      handleCloseCustomerDialog();
      loadData();
    } catch (err) {
      setError(t("customers.operationFailed"));
    }
  };

  const handleOpenPaymentDialog = () => {
    setPaymentDialogOpen(true);
  };

  const handleClosePaymentDialog = () => {
    setPaymentDialogOpen(false);
    setPaymentForm({
      amount: "",
      paymentMethod: "cash",
      notes: "",
    });
  };

  const handleRecordPayment = async () => {
    try {
      await creditLedgerService.recordPayment(shopId, {
        customerId: selectedCustomer.id,
        amount: parseFloat(paymentForm.amount),
        paymentMethod: paymentForm.paymentMethod,
        notes: paymentForm.notes,
      });
      handleClosePaymentDialog();
      loadCustomerLedger(selectedCustomer.id);
      loadCustomerStats(selectedCustomer.id);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || t("creditLedger.paymentFailed"));
    }
  };

  const handlePrintStatement = () => {
    window.print();
  };

  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredEntries = ledgerEntries.filter((entry) => {
    const matchesSearch =
      !searchQuery ||
      entry.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !statusFilter || entry.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredCustomers.length / ROWS_PER_PAGE);
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "success";
      case "partial":
        return "warning";
      case "unpaid":
        return "error";
      default:
        return "default";
    }
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <Box
      sx={{ flexGrow: 1, bgcolor: "background.default", minHeight: "100vh" }}
    >
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-area, .print-area * {
              visibility: visible;
            }
            .print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 20px;
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>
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
                {t("creditLedger.title")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("creditLedger.outstandingDebts")}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => handleOpenCustomerDialog()}
              >
                {t("customers.addCustomer")}
              </Button>
            </Box>
          </Box>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{ bgcolor: "primary.light", color: "primary.contrastText" }}
            >
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <AccountBalanceIcon sx={{ fontSize: 40 }} />
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      {t("creditLedger.totalOutstanding")}
                    </Typography>
                    <Typography variant="h4">
                      {ledgerStats?.totalOutstanding.toFixed(2) || "0.00"}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ bgcolor: "error.light", color: "error.contrastText" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <WarningIcon sx={{ fontSize: 40 }} />
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      {t("creditLedger.overdue")}
                    </Typography>
                    <Typography variant="h4">
                      {ledgerStats?.overdue.toFixed(2) || "0.00"}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{ bgcolor: "success.light", color: "success.contrastText" }}
            >
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <CheckCircleIcon sx={{ fontSize: 40 }} />
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      {t("creditLedger.paymentsReceived")}
                    </Typography>
                    <Typography variant="h4">
                      {ledgerStats?.totalPaid.toFixed(2) || "0.00"}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ bgcolor: "info.light", color: "info.contrastText" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <ReceiptIcon sx={{ fontSize: 40 }} />
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      {t("creditLedger.creditSales")}
                    </Typography>
                    <Typography variant="h4">
                      {ledgerStats?.salesCount || 0}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(e, val) => setActiveTab(val)}
            sx={{ borderBottom: 1, borderColor: "divider" }}
          >
            <Tab label={t("customers.title")} />
            <Tab label={t("creditLedger.ledgerEntries")} />
          </Tabs>
        </Paper>

        {/* Customers Tab */}
        {activeTab === 0 && (
          <>
            {/* Filters */}
            <Paper sx={{ mb: 3, p: 2 }}>
              <Grid container spacing={2}>
                <Grid item size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    placeholder={t("customers.searchCustomer")}
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Customers - Desktop Table */}
            {!isMobile && (
              <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("customers.name")}</TableCell>
                      <TableCell>{t("customers.phone")}</TableCell>
                      <TableCell>{t("customers.creditLimit")}</TableCell>
                      <TableCell>{t("customers.totalDebt")}</TableCell>
                      <TableCell>{t("customers.availableCredit")}</TableCell>
                      <TableCell>{t("creditLedger.overdue")}</TableCell>
                      <TableCell>{t("common.actions")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedCustomers.map((customer) => (
                      <TableRow
                        key={customer.id}
                        hover
                        sx={{
                          "&:hover": { bgcolor: "action.hover" },
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          setSelectedCustomer(customer);
                          setActiveTab(1);
                        }}
                      >
                        <TableCell>
                          <Box
                            sx={{ display: "flex", alignItems: "center", gap: 1 }}
                          >
                            <Avatar sx={{ bgcolor: "primary.main" }}>
                              {customer.name.charAt(0)}
                            </Avatar>
                            <Typography variant="body2" fontWeight="medium">
                              {customer.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{customer.phone}</TableCell>
                        <TableCell>{customer.creditLimit.toFixed(2)}</TableCell>
                        <TableCell>
                          <Typography color="error" fontWeight="medium">
                            {customer.totalDebt.toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            color={
                              customer.availableCredit < 1000
                                ? "error"
                                : "success"
                            }
                            fontWeight="medium"
                          >
                            {customer.availableCredit.toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {customer.overdueEntries > 0 && (
                            <Chip
                              label={customer.overdueEntries}
                              color="error"
                              size="small"
                            />
                          )}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Box sx={{ display: "flex", gap: 0.5 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<PaymentIcon />}
                              onClick={() => {
                                setSelectedCustomer(customer);
                                handleOpenPaymentDialog();
                              }}
                            >
                              {t("creditLedger.makePayment")}
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => {
                                setSelectedCustomer(customer);
                                setActiveTab(1);
                              }}
                            >
                              {t("creditLedger.viewLedger")}
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                    {paginatedCustomers.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          <Box sx={{ py: 6 }}>
                            <Typography
                              variant="h6"
                              color="text.secondary"
                              gutterBottom
                            >
                              {t("customers.noCustomers")}
                            </Typography>
                            <Button
                              variant="contained"
                              startIcon={<AddIcon />}
                              onClick={() => handleOpenCustomerDialog()}
                            >
                              {t("customers.addFirstCustomer")}
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Customers - Mobile Cards */}
            {isMobile && (
              <Grid container spacing={2}>
                {paginatedCustomers.map((customer) => (
                  <Grid item size={{ xs: 12 }} key={customer.id}>
                    <Card
                      sx={{
                        cursor: "pointer",
                        "&:hover": { boxShadow: 6, bgcolor: "action.hover" },
                      }}
                      onClick={() => {
                        setSelectedCustomer(customer);
                        setActiveTab(1);
                      }}
                    >
                      <CardContent>
                        <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                          <Avatar
                            sx={{ width: 56, height: 56, bgcolor: "primary.main" }}
                          >
                            {customer.name.charAt(0)}
                          </Avatar>
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="h6" fontWeight="medium">
                              {customer.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {customer.phone}
                            </Typography>
                          </Box>
                          {customer.overdueEntries > 0 && (
                            <Chip
                              label={`${customer.overdueEntries} ${t("creditLedger.overdue")}`}
                              color="error"
                              size="small"
                            />
                          )}
                        </Box>
                        <Divider sx={{ mb: 2 }} />
                        <Grid container spacing={1}>
                          <Grid item size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                              {t("customers.creditLimit")}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {customer.creditLimit.toFixed(2)}
                            </Typography>
                          </Grid>
                          <Grid item size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                              {t("customers.totalDebt")}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium" color="error">
                              {customer.totalDebt.toFixed(2)}
                            </Typography>
                          </Grid>
                          <Grid item size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                              {t("customers.availableCredit")}
                            </Typography>
                            <Typography
                              variant="body2"
                              fontWeight="medium"
                              color={customer.availableCredit < 1000 ? "error" : "success"}
                            >
                              {customer.availableCredit.toFixed(2)}
                            </Typography>
                          </Grid>
                          <Grid item size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                              {t("creditLedger.overdue")}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {customer.overdueEntries}
                            </Typography>
                          </Grid>
                        </Grid>
                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<PaymentIcon />}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCustomer(customer);
                              handleOpenPaymentDialog();
                            }}
                            fullWidth
                          >
                            {t("creditLedger.makePayment")}
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCustomer(customer);
                              setActiveTab(1);
                            }}
                            fullWidth
                          >
                            {t("creditLedger.viewLedger")}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
                {paginatedCustomers.length === 0 && (
                  <Grid item size={{ xs: 12 }}>
                    <Paper sx={{ p: 6, textAlign: "center" }}>
                      <Typography variant="h6" color="text.secondary" gutterBottom>
                        {t("customers.noCustomers")}
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenCustomerDialog()}
                        sx={{ mt: 2 }}
                      >
                        {t("customers.addFirstCustomer")}
                      </Button>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            )}

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              rowsPerPage={ROWS_PER_PAGE}
              totalRows={filteredCustomers.length}
            />
          </>
        )}

        {/* Ledger Entries Tab */}
        {activeTab === 1 && selectedCustomer && (
          <>
            {/* Customer Info Card */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<KeyboardArrowDownIcon />}
                  onClick={() => {
                    setSelectedCustomer(null);
                    setActiveTab(0);
                  }}
                >
                  {t("common.back")}
                </Button>
                <Typography variant="h6">{t("creditLedger.customerLedger")}</Typography>
                <Box /> {/* Spacer for alignment */}
              </Box>
              <Grid container spacing={3}>
                <Grid item size={{ xs: 12, md: 6 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar
                      sx={{ width: 56, height: 56, bgcolor: "primary.main" }}
                    >
                      {selectedCustomer.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {selectedCustomer.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selectedCustomer.phone}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item size={{ xs: 12, md: 6 }}>
                  <Grid container spacing={2}>
                    <Grid item size={{ xs: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t("customers.creditLimit")}
                      </Typography>
                      <Typography variant="h6">
                        {customerStats?.creditLimit.toFixed(2) || "0.00"}
                      </Typography>
                    </Grid>
                    <Grid item size={{ xs: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t("customers.availableCredit")}
                      </Typography>
                      <Typography
                        variant="h6"
                        color={
                          customerStats?.availableCredit < 1000
                            ? "error"
                            : "success"
                        }
                      >
                        {customerStats?.availableCredit.toFixed(2) || "0.00"}
                      </Typography>
                    </Grid>
                    <Grid item size={{ xs: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t("customers.totalDebt")}
                      </Typography>
                      <Typography variant="h6" color="error">
                        {customerStats?.totalRemaining.toFixed(2) || "0.00"}
                      </Typography>
                    </Grid>
                    <Grid item size={{ xs: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t("creditLedger.paidAmount")}
                      </Typography>
                      <Typography variant="h6" color="success">
                        {customerStats?.totalPaid.toFixed(2) || "0.00"}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 1,
                }}
                className="no-print"
              >
                <Button
                  variant="contained"
                  startIcon={<PaymentIcon />}
                  onClick={handleOpenPaymentDialog}
                >
                  {t("creditLedger.recordPayment")}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<PrintIcon />}
                  onClick={() => setStatementDialogOpen(true)}
                >
                  {t("creditLedger.printStatement")}
                </Button>
              </Box>
            </Paper>

            {/* Ledger Entries - Desktop Table */}
            {!isMobile && (
              <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("common.date")}</TableCell>
                      <TableCell>{t("sales.invoiceNumber")}</TableCell>
                      <TableCell>{t("creditLedger.saleType")}</TableCell>
                      <TableCell>{t("creditLedger.dueDate")}</TableCell>
                      <TableCell align="right">{t("sales.amount")}</TableCell>
                      <TableCell align="right">
                        {t("creditLedger.paidAmount")}
                      </TableCell>
                      <TableCell align="right">
                        {t("creditLedger.remainingBalance")}
                      </TableCell>
                      <TableCell>{t("common.status")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredEntries.map((entry) => (
                      <TableRow key={entry.id} hover>
                        <TableCell>
                          {new Date(entry.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{entry.invoiceNumber || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={
                              entry.type === "sale"
                                ? t("creditLedger.creditSale")
                                : t("creditLedger.payment")
                            }
                            size="small"
                            color={entry.type === "sale" ? "primary" : "success"}
                          />
                        </TableCell>
                        <TableCell>
                          {entry.dueDate
                            ? new Date(entry.dueDate).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell align="right">
                          {entry.amount.toFixed(2)}
                        </TableCell>
                        <TableCell align="right" sx={{ color: "success.main" }}>
                          {entry.paidAmount?.toFixed(2) || "0.00"}
                        </TableCell>
                        <TableCell align="right" sx={{ color: "error.main" }}>
                          {(entry.amount - (entry.paidAmount || 0)).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {entry.type === "sale" && (
                            <Chip
                              label={
                                isOverdue(entry.dueDate) &&
                                entry.remainingAmount > 0
                                  ? t("creditLedger.status.overdue")
                                  : t(`creditLedger.status.${entry.status}`)
                              }
                              size="small"
                              color={getStatusColor(
                                isOverdue(entry.dueDate) &&
                                  entry.remainingAmount > 0
                                  ? "overdue"
                                  : entry.status
                              )}
                            />
                          )}
                          {entry.type === "payment" && (
                            <Chip
                              label={t("creditLedger.status.paid")}
                              size="small"
                              color="success"
                            />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredEntries.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          <Box sx={{ py: 6 }}>
                            <Typography variant="h6" color="text.secondary">
                              {t("creditLedger.noEntries")}
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Ledger Entries - Mobile Cards */}
            {isMobile && (
              <Grid container spacing={2}>
                {filteredEntries.map((entry) => (
                  <Grid item size={{ xs: 12 }} key={entry.id}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                          <Chip
                            label={
                              entry.type === "sale"
                                ? t("creditLedger.creditSale")
                                : t("creditLedger.payment")
                            }
                            size="small"
                            color={entry.type === "sale" ? "primary" : "success"}
                          />
                          {entry.type === "sale" && (
                            <Chip
                              label={
                                isOverdue(entry.dueDate) &&
                                entry.remainingAmount > 0
                                  ? t("creditLedger.status.overdue")
                                  : t(`creditLedger.status.${entry.status}`)
                              }
                              size="small"
                              color={getStatusColor(
                                isOverdue(entry.dueDate) &&
                                  entry.remainingAmount > 0
                                  ? "overdue"
                                  : entry.status
                              )}
                            />
                          )}
                          {entry.type === "payment" && (
                            <Chip
                              label={t("creditLedger.status.paid")}
                              size="small"
                              color="success"
                            />
                          )}
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {entry.invoiceNumber || "-"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(entry.createdAt).toLocaleDateString()}
                          {entry.dueDate && ` • ${t("creditLedger.dueDate")}: ${new Date(entry.dueDate).toLocaleDateString()}`}
                        </Typography>
                        <Divider sx={{ my: 1 }} />
                        <Grid container spacing={1}>
                          <Grid item size={{ xs: 4 }}>
                            <Typography variant="caption" color="text.secondary">
                              {t("sales.amount")}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {entry.amount.toFixed(2)}
                            </Typography>
                          </Grid>
                          <Grid item size={{ xs: 4 }}>
                            <Typography variant="caption" color="text.secondary">
                              {t("creditLedger.paidAmount")}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium" color="success.main">
                              {entry.paidAmount?.toFixed(2) || "0.00"}
                            </Typography>
                          </Grid>
                          <Grid item size={{ xs: 4 }}>
                            <Typography variant="caption" color="text.secondary">
                              {t("creditLedger.remainingBalance")}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium" color="error.main">
                              {(entry.amount - (entry.paidAmount || 0)).toFixed(2)}
                            </Typography>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
                {filteredEntries.length === 0 && (
                  <Grid item size={{ xs: 12 }}>
                    <Paper sx={{ p: 6, textAlign: "center" }}>
                      <Typography variant="h6" color="text.secondary">
                        {t("creditLedger.noEntries")}
                      </Typography>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            )}
          </>
        )}

        {activeTab === 1 && !selectedCustomer && (
          <Paper sx={{ p: 6, textAlign: "center" }}>
            <Typography variant="h6" color="text.secondary">
              {t("customers.noCustomerSelected")}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t("creditLedger.selectCustomerToView")}
            </Typography>
          </Paper>
        )}

        {/* Customer Dialog */}
        <Dialog
          open={customerDialogOpen}
          onClose={handleCloseCustomerDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {selectedCustomer
              ? t("customers.editCustomer")
              : t("customers.createCustomer")}
          </DialogTitle>
          <DialogContent>
            <TextField
              margin="normal"
              required
              fullWidth
              label={t("customers.name")}
              value={customerForm.name}
              onChange={(e) =>
                setCustomerForm({ ...customerForm, name: e.target.value })
              }
            />
            <TextField
              margin="normal"
              required
              fullWidth
              label={t("customers.phone")}
              value={customerForm.phone}
              onChange={(e) =>
                setCustomerForm({ ...customerForm, phone: e.target.value })
              }
            />
            <TextField
              margin="normal"
              fullWidth
              label={t("customers.email")}
              type="email"
              value={customerForm.email}
              onChange={(e) =>
                setCustomerForm({ ...customerForm, email: e.target.value })
              }
            />
            <TextField
              margin="normal"
              fullWidth
              label={t("customers.address")}
              multiline
              rows={2}
              value={customerForm.address}
              onChange={(e) =>
                setCustomerForm({ ...customerForm, address: e.target.value })
              }
            />
            <TextField
              margin="normal"
              required
              fullWidth
              label={t("customers.creditLimit")}
              type="number"
              value={customerForm.creditLimit}
              onChange={(e) =>
                setCustomerForm({
                  ...customerForm,
                  creditLimit: e.target.value,
                })
              }
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseCustomerDialog}>
              {t("common.cancel")}
            </Button>
            <Button onClick={handleSaveCustomer} variant="contained">
              {t("common.save")}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Payment Dialog */}
        <Dialog
          open={paymentDialogOpen}
          onClose={handleClosePaymentDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>{t("creditLedger.recordPayment")}</DialogTitle>
          <DialogContent>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {t("customers.name")}: <strong>{selectedCustomer?.name}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("customers.totalDebt")}:{" "}
                <strong color="error">
                  {customerStats?.totalRemaining.toFixed(2)}
                </strong>
              </Typography>
            </Box>
            <TextField
              margin="normal"
              required
              fullWidth
              label={t("creditLedger.paymentAmount")}
              type="number"
              value={paymentForm.amount}
              onChange={(e) =>
                setPaymentForm({ ...paymentForm, amount: e.target.value })
              }
              inputProps={{ step: "0.01", min: "0" }}
            />
            <FormControl fullWidth margin="normal" required>
              <InputLabel>{t("creditLedger.paymentMethod")}</InputLabel>
              <Select
                value={paymentForm.paymentMethod}
                label={t("creditLedger.paymentMethod")}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    paymentMethod: e.target.value,
                  })
                }
              >
                <MenuItem value="cash">{t("sales.cash")}</MenuItem>
                <MenuItem value="card">{t("sales.card")}</MenuItem>
                <MenuItem value="credit">{t("sales.credit")}</MenuItem>
              </Select>
            </FormControl>
            <TextField
              margin="normal"
              fullWidth
              label={t("creditLedger.paymentNotes")}
              multiline
              rows={2}
              value={paymentForm.notes}
              onChange={(e) =>
                setPaymentForm({ ...paymentForm, notes: e.target.value })
              }
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClosePaymentDialog}>
              {t("common.cancel")}
            </Button>
            <Button onClick={handleRecordPayment} variant="contained">
              {t("creditLedger.confirmPayment")}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Statement Dialog */}
        <Dialog
          open={statementDialogOpen}
          onClose={() => setStatementDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>{t("creditLedger.customerStatement")}</DialogTitle>
          <DialogContent
            sx={{ ".MuiDialogContent-root": { marginTop: "15px !important" } }}
          >
            <Grid container spacing={2}>
              <Grid item size={{ xs: 6 }}>
                <TextField
                  fullWidth
                  label={t("creditLedger.fromDate")}
                  type="date"
                  value={statementForm.fromDate}
                  onChange={(e) =>
                    setStatementForm({
                      ...statementForm,
                      fromDate: e.target.value,
                    })
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item size={{ xs: 6 }}>
                <TextField
                  fullWidth
                  label={t("creditLedger.toDate")}
                  type="date"
                  value={statementForm.toDate}
                  onChange={(e) =>
                    setStatementForm({
                      ...statementForm,
                      toDate: e.target.value,
                    })
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>

            {/* Statement Preview */}
            <Box
              className="print-area"
              sx={{ mt: 3, p: 2, bgcolor: "grey.50" }}
            >
              <Box sx={{ textAlign: "center", mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">
                  {t("creditLedger.customerStatement")}
                </Typography>
                <Typography variant="body1">
                  {selectedCustomer?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedCustomer?.phone}
                </Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" sx={{ mb: 1 }}>
                {t("creditLedger.statementPeriod")}:{" "}
                {new Date(statementForm.fromDate).toLocaleDateString()} -{" "}
                {new Date(statementForm.toDate).toLocaleDateString()}
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("common.date")}</TableCell>
                    <TableCell>{t("sales.invoiceNumber")}</TableCell>
                    <TableCell>{t("common.description")}</TableCell>
                    <TableCell align="right">{t("sales.debit")}</TableCell>
                    <TableCell align="right">{t("sales.credit")}</TableCell>
                    <TableCell align="right">{t("sales.balance")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ledgerEntries
                    .filter(
                      (entry) =>
                        new Date(entry.createdAt) >=
                          new Date(statementForm.fromDate) &&
                        new Date(entry.createdAt) <=
                          new Date(statementForm.toDate)
                    )
                    .map((entry, index, arr) => {
                      const runningBalance = arr
                        .slice(0, index + 1)
                        .reduce(
                          (sum, e) =>
                            sum + (e.type === "sale" ? e.amount : -e.amount),
                          0
                        );
                      return (
                        <TableRow key={entry.id}>
                          <TableCell>
                            {new Date(entry.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{entry.invoiceNumber || "-"}</TableCell>
                          <TableCell>
                            {entry.type === "sale"
                              ? t("creditLedger.creditSale")
                              : `${t("creditLedger.payment")} (${
                                  entry.paymentMethod
                                })`}
                          </TableCell>
                          <TableCell align="right">
                            {entry.type === "sale"
                              ? entry.amount.toFixed(2)
                              : "-"}
                          </TableCell>
                          <TableCell align="right">
                            {entry.type === "payment"
                              ? entry.amount.toFixed(2)
                              : "-"}
                          </TableCell>
                          <TableCell align="right">
                            {runningBalance.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setStatementDialogOpen(false)}>
              {t("common.close")}
            </Button>
            <Button onClick={handlePrintStatement} variant="contained">
              {t("creditLedger.printStatement")}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default CreditLedgerPage;
