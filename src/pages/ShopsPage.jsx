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
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Receipt as ReceiptIcon,
  Payment as PaymentIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { shopService } from "../services/authService";
import Navbar from "../components/Navbar";

function ShopsPage() {
  const { t, i18n } = useTranslation();
  const { user, isAdmin, isOwner } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedShop, setSelectedShop] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
  });

  useEffect(() => {
    loadShops();
  }, []);

  const loadShops = async () => {
    try {
      setLoading(true);
      let data;

      if (isOwner()) {
        try {
          const shop = await shopService.getMyShop();
          data = shop ? [shop] : [];
        } catch (err) {
          data = [];
        }
      } else {
        data = await shopService.getAllShops();
      }

      setShops(data);
    } catch (err) {
      setError(t("shops.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (shop = null) => {
    if (shop) {
      setSelectedShop(shop);
      setFormData({
        name: shop.name,
        address: shop.address,
        phone: shop.phone || "",
      });
    } else {
      setSelectedShop(null);
      setFormData({
        name: "",
        address: "",
        phone: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedShop(null);
    setFormData({
      name: "",
      address: "",
      phone: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation - phone is required for new shops
    if (!selectedShop && !formData.phone) {
      setError(t("validation.phoneRequired"));
      return;
    }
    
    try {
      if (selectedShop) {
        await shopService.updateShop(selectedShop.id, formData);
      } else {
        await shopService.createShop({
          ...formData,
          ownerId: isOwner() ? user?.id : undefined,
        });
      }
      handleCloseDialog();
      loadShops();
    } catch (err) {
      setError(err.response?.data?.message || t("shops.operationFailed"));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t("shops.confirmDelete"))) {
      try {
        await shopService.deleteShop(id);
        loadShops();
      } catch (err) {
        setError(t("shops.failedToDelete"));
      }
    }
  };

  const canManageShops = isAdmin();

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
                {isOwner() ? t("shops.myShop") : t("shops.title")}
              </Typography>
              <Chip
                label={`${t("common.total")}: ${shops.length}`}
                color="primary"
                size="small"
              />
            </Box>
            {canManageShops && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
                size="large"
              >
                {t("shops.addShop")}
              </Button>
            )}
            {isOwner() && shops.length === 0 && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
                size="large"
              >
                {t("shops.createYourShop")}
              </Button>
            )}
          </Box>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {isOwner() && shops.length === 0 && (
          <Paper sx={{ p: 6, textAlign: "center" }}>
            <ReceiptIcon
              sx={{
                fontSize: 80,
                color: "text.secondary",
                opacity: 0.3,
                mb: 2,
              }}
            />
            <Typography variant="h6" gutterBottom>
              {t("shops.noShop")}
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              {t("shops.createYourShop")}
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
              sx={{ mt: 2 }}
            >
              {t("shops.addShop")}
            </Button>
          </Paper>
        )}

        {/* Desktop Table View */}
        {!isMobile && (
          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: "primary.main" }}>
                <TableRow>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("shops.shopName")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("shops.address")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("shops.phone")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("shops.owner")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {shops.map((shop) => (
                  <TableRow
                    key={shop.id}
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
                        <Avatar sx={{ bgcolor: "primary.main" }}>
                          <ReceiptIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {shop.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {shop.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center">{shop.address}</TableCell>
                    <TableCell align="center">
                      {shop.phone && (
                        <Chip
                          label={shop.phone}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </TableCell>
                    <TableCell align="center">
                      {shop.ownerName && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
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
                            {shop.ownerName.charAt(0)}
                          </Avatar>
                          <Typography variant="body2">
                            {shop.ownerName}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      {(canManageShops ||
                        (isOwner() && shop.ownerId === user?.id)) && (
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            gap: 0.5,
                          }}
                        >
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenDialog(shop)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          {canManageShops && (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(shop.id)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {shops.length === 0 && !isOwner() && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Box sx={{ py: 6 }}>
                        <Typography variant="h6" color="text.secondary">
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
            {shops.map((shop) => (
              <Grid item size={{ xs: 12 }} key={shop.id}>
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
                            <Typography variant="h6">{shop.name}</Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              ID: {shop.id}
                            </Typography>
                          </Box>
                        </Box>

                        <Box sx={{ mt: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            {shop.address}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            mt: 1,
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1,
                          }}
                        >
                          {shop.phone && (
                            <Chip
                              label={shop.phone}
                              size="small"
                              variant="outlined"
                            />
                          )}
                          {shop.ownerName && (
                            <Chip
                              avatar={
                                <Avatar sx={{ bgcolor: "secondary.main" }}>
                                  {shop.ownerName.charAt(0)}
                                </Avatar>
                              }
                              label={shop.ownerName}
                              size="small"
                            />
                          )}
                        </Box>

                        <Box
                          sx={{
                            mt: 2,
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {(canManageShops ||
                            (isOwner() && shop.ownerId === user?.id)) && (
                            <>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenDialog(shop)}
                              >
                                <EditIcon />
                              </IconButton>
                              {canManageShops && (
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleDelete(shop.id)}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              )}
                            </>
                          )}
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {shops.length === 0 && !isOwner() && (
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

        {/* Shop Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              {selectedShop ? t("shops.editShop") : t("shops.createShop")}
            </DialogTitle>
            <DialogContent>
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("shops.shopName")}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("shops.address")}
                multiline
                rows={2}
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("shops.phone")}
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder={i18n.language === "ar" ? "+٩٦٦٥٠٠٠٠٠٠٠٠" : "+966500000000"}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>{t("common.cancel")}</Button>
              <Button type="submit" variant="contained">
                {selectedShop ? t("common.save") : t("common.add")}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Container>
    </Box>
  );
}

export default ShopsPage;
