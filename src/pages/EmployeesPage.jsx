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
  useMediaQuery,
  useTheme,
  Avatar,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Switch,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  PersonAdd as PersonAddIcon,
  Search as SearchIcon,
  Email as EmailIcon,
  Badge as BadgeIcon,
  Store as StoreIcon,
  Phone as PhoneIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { userService, shopService } from "../services/authService";
import Pagination from "../components/Pagination";
import Navbar from "../components/Navbar";

const ROWS_PER_PAGE = 10;

function EmployeesPage() {
  const { t, i18n } = useTranslation();
  const { user, isOwner, isAdmin } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [employees, setEmployees] = useState([]);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    shopId: user?.shopId || "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load shops for dropdown (admin can see all, owner sees their shop)
      let shopsData;
      if (isAdmin()) {
        shopsData = await shopService.getAllShops();
      } else if (isOwner()) {
        try {
          const myShop = await shopService.getMyShop();
          shopsData = myShop ? [myShop] : [];
        } catch {
          shopsData = [];
        }
      } else {
        shopsData = [];
      }
      setShops(shopsData);

      // Load employees
      const shopId = user?.shopId;
      if (shopId) {
        const data = await userService.getEmployeesByShop(shopId);
        setEmployees(data);
      } else if (isAdmin()) {
        const allUsers = await userService.getAllUsers();
        const employeeUsers = allUsers.filter((u) => u.role === "EMPLOYEE");
        setEmployees(employeeUsers);
      }
    } catch (err) {
      setError(t("employees.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (employee = null) => {
    if (employee) {
      setSelectedEmployee(employee);
      setFormData({
        name: employee.name,
        email: employee.email || "",
        phoneNumber: employee.phoneNumber || "",
        password: "",
        shopId: employee.shopId || "",
      });
    } else {
      setSelectedEmployee(null);
      // Pre-select user's shop or first available shop
      const defaultShopId =
        user?.shopId || (shops.length > 0 ? shops[0].id : "");
      setFormData({
        name: "",
        email: "",
        phoneNumber: "",
        password: "",
        shopId: defaultShopId,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedEmployee(null);
    setFormData({
      name: "",
      email: "",
      phoneNumber: "",
      password: "",
      shopId: user?.shopId || "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation - phoneNumber is required for new employees
    if (!selectedEmployee && !formData.phoneNumber) {
      setError(t("validation.phoneNumberRequired"));
      return;
    }

    if (!formData.shopId) {
      setError("Please select a shop");
      return;
    }

    try {
      if (selectedEmployee) {
        await userService.updateUser(selectedEmployee.id, formData);
      } else {
        await userService.createEmployee(formData.shopId, {
          name: formData.name,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          password: formData.password,
          role: "EMPLOYEE",
        });
      }
      handleCloseDialog();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || t("employees.operationFailed"));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t("employees.confirmDelete"))) {
      try {
        await userService.deleteUser(id);
        loadData();
      } catch (err) {
        setError(t("employees.failedToDelete"));
      }
    }
  };

  const handleToggleStatus = async (employeeId) => {
    try {
      await userService.toggleEmployeeStatus(user?.shopId || "", employeeId);
      loadData();
    } catch (err) {
      setError(t("employees.operationFailed"));
    }
  };

  const filteredEmployees = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredEmployees.length / ROWS_PER_PAGE);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const canManageEmployees = isOwner() || isAdmin();

  // Get shop name by ID
  const getShopName = (shopId) => {
    const shop = shops.find((s) => s.id === shopId);
    return shop ? shop.name : shopId;
  };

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
                {t("employees.title")}
              </Typography>
              <Chip
                label={`${t("common.total")}: ${employees.length}`}
                color="info"
                size="small"
              />
            </Box>
            {canManageEmployees && (
              <Button
                variant="contained"
                startIcon={<PersonAddIcon sx={{ margin: "0 8px" }} />}
                onClick={() => handleOpenDialog()}
                size="large"
              >
                {t("employees.addEmployee")}
              </Button>
            )}
          </Box>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Search */}
        <Paper sx={{ mb: 3, p: 2 }}>
          <TextField
            fullWidth
            placeholder={`${t("common.search")}...`}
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
        </Paper>

        {/* Desktop Table View */}
        {!isMobile && (
          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: "primary.main" }}>
                <TableRow>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("users.name")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("auth.email")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("auth.phoneNumber")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("shops.shop")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("users.role")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("users.status")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedEmployees.map((employee) => (
                  <TableRow
                    key={employee.id}
                    hover
                    sx={{ "&:hover": { bgcolor: "action.hover" } }}
                  >
                    <TableCell align="center">
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 1.5,
                        }}
                      >
                        <Avatar sx={{ bgcolor: "info.main" }}>
                          {employee.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {employee.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {employee.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 0.5,
                        }}
                      >
                        <EmailIcon fontSize="small" color="action" />
                        <Typography variant="body2">
                          {employee.email || "-"}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 0.5,
                        }}
                      >
                        <PhoneIcon fontSize="small" color="action" />
                        <Typography variant="body2">
                          {employee.phoneNumber || "-"}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      {employee.shopId && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.5,
                          }}
                        >
                          <StoreIcon fontSize="small" color="action" />
                          <Typography variant="body2">
                            {getShopName(employee.shopId)}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        icon={<BadgeIcon />}
                        label={t("roles.employee")}
                        color="info"
                        size="small"
                        variant="filled"
                        sx={{ padding: "10px" }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={
                          employee.isActive !== false
                            ? t("common.active")
                            : t("common.inactive")
                        }
                        color={
                          employee.isActive !== false ? "success" : "default"
                        }
                        size="small"
                        variant={
                          employee.isActive !== false ? "filled" : "outlined"
                        }
                      />
                    </TableCell>
                    <TableCell align="right">
                      {canManageEmployees && (
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                            alignItems: "center",
                          }}
                        >
                          <Switch
                            size="small"
                            checked={employee.isActive !== false}
                            onChange={() => handleToggleStatus(employee.id)}
                            color="success"
                            sx={{ mr: 1 }}
                          />
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenDialog(employee)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(employee.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedEmployees.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Box sx={{ py: 6 }}>
                        <Typography
                          variant="h6"
                          color="text.secondary"
                          gutterBottom
                        >
                          {t("common.noResults")}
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
            {paginatedEmployees.map((employee) => (
              <Grid item size={{ xs: 12 }} key={employee.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: "flex", gap: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: "info.main",
                          width: 56,
                          height: 56,
                          flexShrink: 0,
                        }}
                      >
                        {employee.name.charAt(0)}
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
                              {employee.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              ID: {employee.id}
                            </Typography>
                          </Box>
                          <Chip
                            icon={<BadgeIcon />}
                            label={t("roles.employee")}
                            color="info"
                            size="small"
                          />
                        </Box>

                        <Box
                          sx={{
                            mt: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <EmailIcon fontSize="small" color="action" />
                          <Typography variant="body2">
                            {employee.email || "-"}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            mt: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <PhoneIcon fontSize="small" color="action" />
                          <Typography variant="body2">
                            {employee.phoneNumber || "-"}
                          </Typography>
                        </Box>

                        {employee.shopId && (
                          <Box
                            sx={{
                              mt: 1,
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                            }}
                          >
                            <StoreIcon fontSize="small" color="action" />
                            <Typography variant="body2">
                              {getShopName(employee.shopId)}
                            </Typography>
                          </Box>
                        )}

                        <Box
                          sx={{
                            mt: 2,
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {canManageEmployees && (
                            <>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenDialog(employee)}
                              >
                                <EditIcon />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDelete(employee.id)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </>
                          )}
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {paginatedEmployees.length === 0 && (
              <Grid item size={{ xs: 12 }}>
                <Paper sx={{ p: 6, textAlign: "center" }}>
                  <Typography variant="h6" color="text.secondary">
                    {t("common.noResults")}
                  </Typography>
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
          totalRows={filteredEmployees.length}
        />

        {/* Employee Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              {selectedEmployee
                ? t("employees.editEmployee")
                : t("employees.createEmployee")}
            </DialogTitle>
            <DialogContent>
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("users.name")}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
              <TextField
                margin="normal"
                fullWidth
                label={`${t("auth.email")} (${t("common.optional")})`}
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder={i18n.language === "ar" ? "example@email.com" : "example@email.com"}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("auth.phoneNumber")}
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) =>
                  setFormData({ ...formData, phoneNumber: e.target.value })
                }
                placeholder={i18n.language === "ar" ? "+٩٦٦٥٠٠٠٠٠٠٠٠" : "+966500000000"}
              />
              {!selectedEmployee && (
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label={t("auth.password")}
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
              )}
              {(isAdmin() || shops.length > 1) && shops.length > 0 ? (
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>{t("shops.shop")}</InputLabel>
                  <Select
                    value={formData.shopId}
                    label={t("shops.shop")}
                    onChange={(e) =>
                      setFormData({ ...formData, shopId: e.target.value })
                    }
                  >
                    {shops.map((shop) => (
                      <MenuItem key={shop.id} value={shop.id}>
                        {shop.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ) : (
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label={t("shops.shop")}
                  value={formData.shopId}
                  InputProps={{ readOnly: true }}
                  helperText={
                    shops.length > 0
                      ? getShopName(formData.shopId)
                      : "No shop assigned"
                  }
                />
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>{t("common.cancel")}</Button>
              <Button type="submit" variant="contained">
                {selectedEmployee ? t("common.save") : t("common.add")}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Container>
    </Box>
  );
}

export default EmployeesPage;
