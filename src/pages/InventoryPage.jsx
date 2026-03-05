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
  Avatar,
  useMediaQuery,
  useTheme,
  Divider,
} from "@mui/material";
import {
  History as HistoryIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { productService, inventoryService } from "../services/authService";
import Pagination from "../components/Pagination";
import Navbar from "../components/Navbar";

const ROWS_PER_PAGE = 10;

function InventoryPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openAdjustDialog, setOpenAdjustDialog] = useState(false);
  const [openHistoryDialog, setOpenHistoryDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [adjustmentData, setAdjustmentData] = useState({
    type: "in",
    quantity: "",
    reason: "",
    note: "",
  });
  const [stockHistory, setStockHistory] = useState([]);

  const shopId = user?.shopId;

  useEffect(() => {
    if (shopId) {
      loadProducts();
    }
  }, [shopId]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAllProducts(shopId);
      setProducts(data);
    } catch (err) {
      setError(t("products.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdjustDialog = (product) => {
    setSelectedProduct(product);
    setAdjustmentData({
      type: "in",
      quantity: "",
      reason: "",
      note: "",
    });
    setOpenAdjustDialog(true);
  };

  const handleCloseAdjustDialog = () => {
    setOpenAdjustDialog(false);
    setSelectedProduct(null);
    setAdjustmentData({
      type: "in",
      quantity: "",
      reason: "",
      note: "",
    });
  };

  const handleOpenHistoryDialog = async (product) => {
    setSelectedProduct(product);
    try {
      const history = await inventoryService.getStockHistory(
        shopId,
        product.id
      );
      setStockHistory(history);
      setOpenHistoryDialog(true);
    } catch (err) {
      setError(t("inventory.failedToLoad"));
    }
  };

  const handleCloseHistoryDialog = () => {
    setOpenHistoryDialog(false);
    setSelectedProduct(null);
    setStockHistory([]);
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    try {
      await inventoryService.adjustStock(shopId, selectedProduct.id, {
        adjustmentType: adjustmentData.type,
        quantity: parseInt(adjustmentData.quantity),
        reason: adjustmentData.reason,
        note: adjustmentData.note,
      });
      handleCloseAdjustDialog();
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || t("inventory.adjustmentFailed"));
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredProducts.length / ROWS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const getStockStatus = (quantity) => {
    if (quantity <= 0)
      return { label: t("products.outOfStock"), color: "error" };
    if (quantity <= 10)
      return { label: t("products.lowStock"), color: "warning" };
    return { label: t("products.inStock"), color: "success" };
  };

  const inventorySummary = {
    totalProducts: products.length,
    totalValue: products.reduce((sum, p) => sum + p.costPrice * p.quantity, 0),
    lowStockItems: products.filter((p) => p.quantity <= 10 && p.quantity > 0)
      .length,
    outOfStockItems: products.filter((p) => p.quantity <= 0).length,
  };

  if (!shopId) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="warning">{t("shops.noShop")}</Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1">
            {t("inventory.title")}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Inventory Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h4">
                  {inventorySummary.totalProducts}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("inventory.totalProducts")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h4">
                  {inventorySummary.totalValue.toFixed(2)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("inventory.totalValue")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" color="warning.main">
                  {inventorySummary.lowStockItems}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("inventory.lowStockItems")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" color="error.main">
                  {inventorySummary.outOfStockItems}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("inventory.outOfStockItems")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Search */}
        <Paper sx={{ mb: 3, p: 2 }}>
          <TextField
            fullWidth
            placeholder={t("products.searchProduct")}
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

        {/* Stock Table - Desktop */}
        {!isMobile && (
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead sx={{ bgcolor: "primary.main" }}>
                <TableRow>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("products.image")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("products.name")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("products.category")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("inventory.currentStock")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("products.stockInfo")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedProducts.map((product) => {
                  const stockStatus = getStockStatus(product.quantity);
                  return (
                    <TableRow key={product.id}>
                      <TableCell align="center">
                        <Box
                          component="img"
                          src={
                            product.image ||
                            "https://via.placeholder.com/50?text=Product"
                          }
                          alt={product.name}
                          sx={{
                            width: 50,
                            height: 50,
                            objectFit: "cover",
                            borderRadius: 1,
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">{product.name}</TableCell>
                      <TableCell align="center">
                        {product.category && (
                          <Chip
                            label={product.category}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {product.quantity || 0}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={stockStatus.label}
                          color={stockStatus.color}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleOpenAdjustDialog(product)}
                          title={t("inventory.stockIn")}
                        >
                          <AddIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleOpenAdjustDialog(product)}
                          title={t("inventory.stockOut")}
                        >
                          <RemoveIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenHistoryDialog(product)}
                          title={t("inventory.stockHistory")}
                        >
                          <HistoryIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {paginatedProducts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ py: 4 }}
                      >
                        {t("products.noProducts")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Stock Cards - Mobile */}
        {isMobile && (
          <Grid container spacing={2}>
            {paginatedProducts.map((product) => {
              const stockStatus = getStockStatus(product.quantity);
              return (
                <Grid item size={{ xs: 12 }} key={product.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                        <Box
                          component="img"
                          src={
                            product.image ||
                            "https://via.placeholder.com/100?text=Product"
                          }
                          alt={product.name}
                          sx={{
                            width: 80,
                            height: 80,
                            objectFit: "cover",
                            borderRadius: 2,
                          }}
                        />
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6" fontWeight="medium">
                            {product.name}
                          </Typography>
                          {product.category && (
                            <Chip
                              label={product.category}
                              size="small"
                              variant="outlined"
                              sx={{ mt: 1 }}
                            />
                          )}
                        </Box>
                      </Box>
                      <Divider sx={{ mb: 2 }} />
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 2,
                        }}
                      >
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            {t("inventory.currentStock")}
                          </Typography>
                          <Typography variant="h5" fontWeight="bold">
                            {product.quantity || 0}
                          </Typography>
                        </Box>
                        <Chip
                          label={stockStatus.label}
                          color={stockStatus.color}
                          size="medium"
                        />
                      </Box>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="success"
                          startIcon={<AddIcon />}
                          onClick={() => handleOpenAdjustDialog(product)}
                          fullWidth
                        >
                          {t("inventory.stockIn")}
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<RemoveIcon />}
                          onClick={() => handleOpenAdjustDialog(product)}
                          fullWidth
                        >
                          {t("inventory.stockOut")}
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="primary"
                          startIcon={<HistoryIcon />}
                          onClick={() => handleOpenHistoryDialog(product)}
                          fullWidth
                        >
                          {t("inventory.history")}
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
            {paginatedProducts.length === 0 && (
              <Grid item size={{ xs: 12 }}>
                <Paper sx={{ p: 6, textAlign: "center" }}>
                  <Typography variant="body2" color="text.secondary">
                    {t("products.noProducts")}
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
          totalRows={filteredProducts.length}
        />

        {/* Adjust Stock Dialog */}
        <Dialog
          open={openAdjustDialog}
          onClose={handleCloseAdjustDialog}
          maxWidth="sm"
          fullWidth
        >
          <form onSubmit={handleAdjustStock}>
            <DialogTitle>
              {t("inventory.adjustStock")} - {selectedProduct?.name}
            </DialogTitle>
            <DialogContent>
              <Typography variant="body2" sx={{ mb: 2 }}>
                {t("inventory.currentStock")}: {selectedProduct?.quantity || 0}
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    select
                    label={t("inventory.adjustment")}
                    value={adjustmentData.type}
                    onChange={(e) =>
                      setAdjustmentData({
                        ...adjustmentData,
                        type: e.target.value,
                      })
                    }
                  >
                    <MenuItem value="in">{t("inventory.stockIn")}</MenuItem>
                    <MenuItem value="out">{t("inventory.stockOut")}</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    label={t("products.quantity")}
                    type="number"
                    inputProps={{ min: "1" }}
                    value={adjustmentData.quantity}
                    onChange={(e) =>
                      setAdjustmentData({
                        ...adjustmentData,
                        quantity: e.target.value,
                      })
                    }
                  />
                </Grid>
              </Grid>
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("inventory.reason")}
                value={adjustmentData.reason}
                onChange={(e) =>
                  setAdjustmentData({
                    ...adjustmentData,
                    reason: e.target.value,
                  })
                }
              />
              <TextField
                margin="normal"
                fullWidth
                label={t("inventory.adjustmentNote")}
                multiline
                rows={2}
                value={adjustmentData.note}
                onChange={(e) =>
                  setAdjustmentData({ ...adjustmentData, note: e.target.value })
                }
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseAdjustDialog}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant="contained">
                {t("common.save")}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* Stock History Dialog */}
        <Dialog
          open={openHistoryDialog}
          onClose={handleCloseHistoryDialog}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {t("inventory.stockHistory")} - {selectedProduct?.name}
          </DialogTitle>
          <DialogContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("sales.saleDate")}</TableCell>
                    <TableCell>{t("inventory.adjustment")}</TableCell>
                    <TableCell align="center">
                      {t("products.quantity")}
                    </TableCell>
                    <TableCell>{t("inventory.reason")}</TableCell>
                    <TableCell>{t("inventory.adjustmentNote")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stockHistory.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {new Date(item.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            item.type === "in"
                              ? t("inventory.stockIn")
                              : t("inventory.stockOut")
                          }
                          color={item.type === "in" ? "success" : "error"}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">{item.quantity}</TableCell>
                      <TableCell>{item.reason}</TableCell>
                      <TableCell>{item.note || "-"}</TableCell>
                    </TableRow>
                  ))}
                  {stockHistory.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ py: 4 }}
                        >
                          {t("common.noResults")}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseHistoryDialog}>
              {t("common.close")}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default InventoryPage;
