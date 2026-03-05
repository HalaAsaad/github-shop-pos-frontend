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
  MenuItem,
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
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  PersonAdd as PersonAddIcon,
  Search as SearchIcon,
  Email as EmailIcon,
  Badge as BadgeIcon,
  Phone as PhoneIcon,
  Store as StoreIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { userService, shopService } from "../services/authService";
import Pagination from "../components/Pagination";
import Navbar from "../components/Navbar";
import { Switch } from "@mui/material";

const ROWS_PER_PAGE = 10;

const ROLES = [
  { value: "ADMIN", label: "roles.admin" },
  { value: "OWNER", label: "roles.owner" },
  { value: "EMPLOYEE", label: "roles.employee" },
];

function UsersPage() {
  const { t, i18n } = useTranslation();
  const { user, isAdmin, isOwner } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [users, setUsers] = useState([]);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "EMPLOYEE",
    shopId: "",
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getAllUsers();
      setUsers(data);

      // Load shops for dropdown
      const shopsData = await shopService.getAllShops();
      setShops(shopsData);
    } catch (err) {
      setError(t("users.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({
        name: user.name,
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
        password: "",
        role: user.role,
        shopId: user.shopId || "",
      });
    } else {
      setSelectedUser(null);
      setFormData({
        name: "",
        email: "",
        phoneNumber: "",
        password: "",
        role: "EMPLOYEE",
        shopId: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUser(null);
    setFormData({
      name: "",
      email: "",
      phoneNumber: "",
      password: "",
      role: "EMPLOYEE",
      shopId: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation - phoneNumber is required
    if (!formData.phoneNumber) {
      setError(t("validation.phoneNumberRequired"));
      return;
    }

    try {
      if (selectedUser) {
        await userService.updateUser(selectedUser.id, formData);
      } else {
        await userService.createUser(formData);
      }
      handleCloseDialog();
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || t("users.operationFailed"));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t("users.confirmDelete"))) {
      try {
        await userService.deleteUser(id);
        loadUsers();
      } catch (err) {
        setError(t("users.failedToDelete"));
      }
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await userService.toggleUserStatus(id);
      loadUsers();
    } catch (err) {
      setError(t("users.operationFailed"));
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / ROWS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const getRoleColor = (role) => {
    switch (role) {
      case "ADMIN":
        return "error";
      case "OWNER":
        return "warning";
      case "EMPLOYEE":
        return "info";
      default:
        return "default";
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "ADMIN":
        return "👑";
      case "OWNER":
        return "🏪";
      case "EMPLOYEE":
        return "👤";
      default:
        return "👤";
    }
  };

  const canCreateUser = isAdmin() || isOwner();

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
                {t("users.title")}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Chip
                  label={`${t("roles.admin")}: ${
                    users.filter((u) => u.role === "ADMIN").length
                  }`}
                  color="error"
                  size="small"
                />
                <Chip
                  label={`${t("roles.owner")}: ${
                    users.filter((u) => u.role === "OWNER").length
                  }`}
                  color="warning"
                  size="small"
                />
                <Chip
                  label={`${t("roles.employee")}: ${
                    users.filter((u) => u.role === "EMPLOYEE").length
                  }`}
                  color="info"
                  size="small"
                />
              </Box>
            </Box>
            {canCreateUser && (
              <Button
                variant="contained"
                startIcon={<PersonAddIcon />}
                onClick={() => handleOpenDialog()}
                size="large"
              >
                {t("users.addUser")}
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
                {paginatedUsers.map((userItem) => (
                  <TableRow
                    key={userItem.id}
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
                        <Avatar
                          sx={{
                            bgcolor:
                              userItem.role === "ADMIN"
                                ? "error.main"
                                : userItem.role === "OWNER"
                                ? "warning.main"
                                : "info.main",
                          }}
                        >
                          {userItem.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {userItem.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {userItem.id}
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
                          {userItem.email || "-"}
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
                          {userItem.phoneNumber || "-"}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={
                          userItem.isActive
                            ? t("common.active")
                            : t("common.inactive")
                        }
                        color={userItem.isActive ? "success" : "default"}
                        size="small"
                        variant={userItem.isActive ? "filled" : "outlined"}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        icon={<BadgeIcon />}
                        label={t(`roles.${userItem.role.toLowerCase()}`)}
                        color={getRoleColor(userItem.role)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      {canCreateUser && (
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
                            checked={userItem.isActive}
                            onChange={() =>
                              handleToggleStatus(userItem.id, userItem.isActive)
                            }
                            color="success"
                            sx={{ mr: 1 }}
                          />
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenDialog(userItem)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(userItem.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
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
            {paginatedUsers.map((userItem) => (
              <Grid item size={{ xs: 12 }} key={userItem.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: "flex", gap: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: getRoleColor(userItem.role),
                          width: 56,
                          height: 56,
                          flexShrink: 0,
                        }}
                      >
                        {userItem.name.charAt(0)}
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
                              {userItem.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              ID: {userItem.id}
                            </Typography>
                          </Box>
                          <Chip
                            icon={<BadgeIcon />}
                            label={t(`roles.${userItem.role.toLowerCase()}`)}
                            color={getRoleColor(userItem.role)}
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
                            {userItem.email || "-"}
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
                            {userItem.phoneNumber || "-"}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            mt: 1,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <Chip
                            icon={<BadgeIcon />}
                            label={t(`roles.${userItem.role.toLowerCase()}`)}
                            color={getRoleColor(userItem.role)}
                            size="small"
                            variant="filled"
                          />
                          <Chip
                            label={
                              userItem.isActive
                                ? t("common.active")
                                : t("common.inactive")
                            }
                            color={userItem.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>

                        {canCreateUser && (
                          <Box
                            sx={{
                              mt: 2,
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <Switch
                              size="small"
                              checked={userItem.isActive}
                              onChange={() =>
                                handleToggleStatus(
                                  userItem.id,
                                  userItem.isActive
                                )
                              }
                              color="success"
                            />
                            <Box sx={{ display: "flex", gap: 0.5 }}>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenDialog(userItem)}
                              >
                                <EditIcon />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDelete(userItem.id)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Box>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {paginatedUsers.length === 0 && (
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
          totalRows={filteredUsers.length}
        />

        {/* User Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              {selectedUser ? t("users.editUser") : t("users.createUser")}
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
                placeholder={
                  i18n.language === "ar"
                    ? "example@email.com"
                    : "example@email.com"
                }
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
                placeholder={
                  i18n.language === "ar" ? "+٩٦٦٥٠٠٠٠٠٠٠٠" : "+966500000000"
                }
              />
              {!selectedUser && (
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
              <TextField
                margin="normal"
                required
                fullWidth
                select
                label={t("users.role")}
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                disabled={!isAdmin()}
              >
                {ROLES.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {t(option.label)}
                  </MenuItem>
                ))}
              </TextField>
              {(formData.role === "EMPLOYEE" || formData.role === "OWNER") && (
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
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>{t("common.cancel")}</Button>
              <Button type="submit" variant="contained">
                {selectedUser ? t("common.save") : t("common.add")}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Container>
    </Box>
  );
}

export default UsersPage;
