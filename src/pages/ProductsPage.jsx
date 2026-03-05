import { useState, useEffect, useMemo } from "react";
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
  useMediaQuery,
  useTheme,
  Avatar,
  Rating,
  Radio,
  FormControlLabel,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Warning as WarningIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { productService, categoryService } from "../services/authService";
import Pagination from "../components/Pagination";
import Navbar from "../components/Navbar";

const ROWS_PER_PAGE = 10;

function ProductsPage() {
  const { t } = useTranslation();
  const { user, isOwner } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    categoryId: "",
    costPrice: "",
    sellingPrice: "",
    initialQuantity: "",
    image: null,
    imagePreview: null,
    productType: "fixed",
    unitType: "piece",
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
      const [productsData, categoriesData] = await Promise.all([
        productService.getAllProducts(shopId),
        categoryService.getAllCategories(shopId),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err) {
      setError(t("products.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (product = null) => {
    if (product) {
      setSelectedProduct(product);
      setFormData({
        name: product.name,
        categoryId: product.categoryId || "",
        costPrice: product.costPrice?.toString() || "",
        sellingPrice: product.sellingPrice?.toString() || "",
        initialQuantity: product.quantity?.toString() || "",
        image: null,
        imagePreview: product.image || null,
        productType: product.productType || "fixed",
        unitType: product.unitType || "piece",
      });
    } else {
      setSelectedProduct(null);
      setFormData({
        name: "",
        categoryId: categories.length > 0 ? categories[0].id : "",
        costPrice: "",
        sellingPrice: "",
        initialQuantity: "",
        image: null,
        imagePreview: null,
        productType: "fixed",
        unitType: "piece",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedProduct(null);
    setFormData({
      name: "",
      categoryId: categories.length > 0 ? categories[0].id : "",
      costPrice: "",
      sellingPrice: "",
      initialQuantity: "",
      image: null,
      imagePreview: null,
      productType: "fixed",
      unitType: "piece",
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          image: file,
          imagePreview: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const productData = {
      ...formData,
      categoryId: formData.categoryId || null,
      costPrice: parseFloat(formData.costPrice) || 0,
      sellingPrice: parseFloat(formData.sellingPrice) || 0,
      initialQuantity: formData.productType === "fixed" 
        ? parseInt(formData.initialQuantity) || 0 
        : parseFloat(formData.initialQuantity) || 0,
      image: formData.imagePreview,
      productType: formData.productType,
      unitType: formData.productType === "variable" ? formData.unitType : "piece",
    };

    try {
      if (selectedProduct) {
        await productService.updateProduct(
          shopId,
          selectedProduct.id,
          productData
        );
      } else {
        await productService.createProduct(shopId, productData);
      }
      handleCloseDialog();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || t("products.operationFailed"));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t("products.confirmDelete"))) {
      try {
        await productService.deleteProduct(shopId, id);
        loadData();
      } catch (err) {
        setError(t("products.failedToDelete"));
      }
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        !categoryFilter || product.categoryId === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, categoryFilter]);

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

  const lowStockCount = products.filter(
    (p) => p.quantity <= 10 && p.quantity > 0
  ).length;
  const outOfStockCount = products.filter((p) => p.quantity <= 0).length;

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
                {t("products.title")}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Chip
                  label={`${t("products.inStock")}: ${
                    products.length - lowStockCount - outOfStockCount
                  }`}
                  color="success"
                  size="small"
                />
                <Chip
                  label={`${t("products.lowStock")}: ${lowStockCount}`}
                  color="warning"
                  size="small"
                />
                <Chip
                  label={`${t("products.outOfStock")}: ${outOfStockCount}`}
                  color="error"
                  size="small"
                />
              </Box>
            </Box>
            {isOwner() && (
              <Button
                variant="contained"
                startIcon={<AddIcon sx={{ margin: "0 5px" }} />}
                onClick={() => handleOpenDialog()}
                size="large"
              >
                {t("products.addProduct")}
              </Button>
            )}
          </Box>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Paper sx={{ mb: 3, p: 2 }}>
          <Grid container spacing={2}>
            <Grid item size={{ xs: 12, md: 8 }}>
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
            </Grid>
            <Grid item size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel>{t("products.filterByCategory")}</InputLabel>
                <Select
                  value={categoryFilter}
                  label={t("products.filterByCategory")}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <MenuItem value="">
                    <em>{t("products.allCategories")}</em>
                  </MenuItem>
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Desktop Table View */}
        {!isMobile && (
          <>
            <TableContainer component={Paper} sx={{ mb: 3 }}>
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
                      {t("products.costPrice")}
                    </TableCell>
                    <TableCell align="center" sx={{ color: "white" }}>
                      {t("products.sellingPrice")}
                    </TableCell>
                    <TableCell align="center" sx={{ color: "white" }}>
                      {t("products.stockQuantity")}
                    </TableCell>
                    <TableCell align="center" sx={{ color: "white" }}>
                      {t("products.stockInfo")}
                    </TableCell>
                    <TableCell align="center" sx={{ color: "white" }}>
                      {t("products.profit")}
                    </TableCell>
                    <TableCell align="center" sx={{ color: "white" }}>
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedProducts.map((product) => {
                    const stockStatus = getStockStatus(product.quantity);
                    const profit = product.sellingPrice - product.costPrice;
                    const profitMargin = (
                      (profit / product.costPrice) *
                      100
                    ).toFixed(1);
                    return (
                      <TableRow
                        key={product.id}
                        hover
                        sx={{
                          "&:hover": { bgcolor: "action.hover" },
                          bgcolor:
                            product.quantity <= 0 ? "error.lighter" : "inherit",
                        }}
                      >
                        <TableCell align="center">
                          <Box
                            component="img"
                            src={product.image || "https://via.placeholder.com/50?text=Product"}
                            alt={product.name}
                            sx={{
                              width: 50,
                              height: 50,
                              objectFit: "cover",
                              borderRadius: 1,
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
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
                                bgcolor:
                                  categories.find(
                                    (c) => c.id === product.categoryId
                                  )?.color || "primary.main",
                                width: 40,
                                height: 40,
                              }}
                            >
                              {product.name.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {product.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                ID: {product.id}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          {product.categoryId && (
                            <Chip
                              label={
                                categories.find(
                                  (c) => c.id === product.categoryId
                                )?.name || product.category
                              }
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" fontWeight="medium">
                            {product.costPrice?.toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography
                            variant="body2"
                            fontWeight="medium"
                            color="primary"
                          >
                            {product.sellingPrice?.toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5 }}>
                            <Typography variant="body2" fontWeight="medium">
                              {product.quantity || 0}
                            </Typography>
                            {product.productType === "variable" && (
                              <Typography variant="caption" color="text.secondary">
                                {t("products.units." + (product.unitType || "piece"))}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={stockStatus.label}
                            color={stockStatus.color}
                            size="small"
                            variant={
                              stockStatus.color === "default"
                                ? "outlined"
                                : "filled"
                            }
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Box
                            sx={{
                              textAlign: "right",
                              flexDirection: "column",
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight="medium"
                              color="success.main"
                            >
                              +{profit.toFixed(2)}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {profitMargin}%
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          {isOwner() && (
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: 0.5,
                              }}
                            >
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenDialog(product)}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDelete(product.id)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {paginatedProducts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Box sx={{ py: 6 }}>
                          <Typography
                            variant="h6"
                            color="text.secondary"
                            gutterBottom
                          >
                            {t("products.noProducts")}
                          </Typography>
                          {isOwner() && (
                            <Button
                              variant="contained"
                              startIcon={<AddIcon />}
                              onClick={() => handleOpenDialog()}
                            >
                              {t("products.addFirstProduct")}
                            </Button>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}

        {/* Mobile Card View */}
        {isMobile && (
          <Grid container spacing={2}>
            {paginatedProducts.map((product) => {
              const stockStatus = getStockStatus(product.quantity);
              const profit = product.sellingPrice - product.costPrice;
              return (
                <Grid item size={{ xs: 12 }} key={product.id}>
                  <Card sx={{ position: "relative" }}>
                    <CardContent>
                      <Box sx={{ display: "flex", gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor:
                              product.category === "Electronics"
                                ? "primary.main"
                                : product.category === "Accessories"
                                ? "secondary.main"
                                : product.category === "Audio"
                                ? "success.main"
                                : "info.main",
                            width: 56,
                            height: 56,
                            flexShrink: 0,
                          }}
                        >
                          {product.name.charAt(0)}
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
                                {product.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                ID: {product.id}
                              </Typography>
                            </Box>
                            <Chip
                              label={stockStatus.label}
                              color={stockStatus.color}
                              size="small"
                            />
                          </Box>

                          <Box sx={{ mt: 1, display: "flex", gap: 1 }}>
                            {product.category && (
                              <Chip
                                label={product.category}
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </Box>

                          <Grid container spacing={1} sx={{ mt: 1 }}>
                            <Grid item size={{ xs: 4 }}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {t("products.costPrice")}
                              </Typography>
                              <Typography variant="body2" fontWeight="medium">
                                {product.costPrice?.toFixed(2)}
                              </Typography>
                            </Grid>
                            <Grid item size={{ xs: 4 }}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {t("products.sellingPrice")}
                              </Typography>
                              <Typography
                                variant="body2"
                                fontWeight="medium"
                                color="primary"
                              >
                                {product.sellingPrice?.toFixed(2)}
                              </Typography>
                            </Grid>
                            <Grid item size={{ xs: 4 }}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {t("products.profit")}
                              </Typography>
                              <Typography
                                variant="body2"
                                fontWeight="medium"
                                color="success.main"
                              >
                                +{profit.toFixed(2)}
                              </Typography>
                            </Grid>
                          </Grid>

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
                                {t("products.stockQuantity")}
                              </Typography>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <Typography variant="body2" fontWeight="medium">
                                  {product.quantity || 0}
                                </Typography>
                                {product.productType === "variable" && (
                                  <Typography variant="caption" color="text.secondary">
                                    {t("products.units." + (product.unitType || "piece"))}
                                  </Typography>
                                )}
                              </Box>
                            </Box>
                            {isOwner() && (
                              <Box sx={{ display: "flex", gap: 0.5 }}>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleOpenDialog(product)}
                                >
                                  <EditIcon />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleDelete(product.id)}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Box>
                            )}
                          </Box>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
            {paginatedProducts.length === 0 && (
              <Grid item size={{ xs: 12 }}>
                <Paper sx={{ p: 6, textAlign: "center" }}>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    {t("products.noProducts")}
                  </Typography>
                  {isOwner() && (
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => handleOpenDialog()}
                      sx={{ mt: 2 }}
                    >
                      {t("products.addFirstProduct")}
                    </Button>
                  )}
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

        {/* Product Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              {selectedProduct
                ? t("products.editProduct")
                : t("products.createProduct")}
            </DialogTitle>
            <DialogContent>
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("products.name")}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
              <FormControl fullWidth margin="normal" required>
                <InputLabel>{t("products.category")}</InputLabel>
                <Select
                  value={formData.categoryId}
                  label={t("products.category")}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            bgcolor: cat.color,
                          }}
                        />
                        {cat.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Box sx={{ mt: 2, mb: 2 }}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<AddIcon />}
                  fullWidth
                >
                  {t("products.uploadImage")}
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </Button>
                {formData.imagePreview && (
                  <Box sx={{ mt: 2, textAlign: "center" }}>
                    <Box
                      component="img"
                      src={formData.imagePreview}
                      alt="Product preview"
                      sx={{
                        maxWidth: 200,
                        maxHeight: 200,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    />
                  </Box>
                )}
              </Box>
              <Box sx={{ mt: 2, mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  {t("products.productType")}
                </Typography>
                <Box sx={{ display: "flex", gap: 2 }}>
                  <FormControlLabel
                    control={
                      <Radio
                        checked={formData.productType === "fixed"}
                        onChange={(e) =>
                          setFormData({ ...formData, productType: "fixed" })
                        }
                      />
                    }
                    label={t("products.fixedProduct")}
                  />
                  <FormControlLabel
                    control={
                      <Radio
                        checked={formData.productType === "variable"}
                        onChange={(e) =>
                          setFormData({ ...formData, productType: "variable" })
                        }
                      />
                    }
                    label={t("products.variableProduct")}
                  />
                </Box>
              </Box>
              {formData.productType === "variable" && (
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>{t("products.unitType")}</InputLabel>
                  <Select
                    value={formData.unitType}
                    label={t("products.unitType")}
                    onChange={(e) =>
                      setFormData({ ...formData, unitType: e.target.value })
                    }
                  >
                    <MenuItem value="kg">{t("products.units.kg")}</MenuItem>
                    <MenuItem value="g">{t("products.units.g")}</MenuItem>
                    <MenuItem value="mg">{t("products.units.mg")}</MenuItem>
                    <MenuItem value="lb">{t("products.units.lb")}</MenuItem>
                    <MenuItem value="oz">{t("products.units.oz")}</MenuItem>
                    <MenuItem value="l">{t("products.units.l")}</MenuItem>
                    <MenuItem value="ml">{t("products.units.ml")}</MenuItem>
                    <MenuItem value="cl">{t("products.units.cl")}</MenuItem>
                    <MenuItem value="gal">{t("products.units.gal")}</MenuItem>
                    <MenuItem value="pt">{t("products.units.pt")}</MenuItem>
                    <MenuItem value="qt">{t("products.units.qt")}</MenuItem>
                    <MenuItem value="m">{t("products.units.m")}</MenuItem>
                    <MenuItem value="cm">{t("products.units.cm")}</MenuItem>
                    <MenuItem value="mm">{t("products.units.mm")}</MenuItem>
                    <MenuItem value="ft">{t("products.units.ft")}</MenuItem>
                    <MenuItem value="in">{t("products.units.in")}</MenuItem>
                    <MenuItem value="yd">{t("products.units.yd")}</MenuItem>
                    <MenuItem value="sqm">{t("products.units.sqm")}</MenuItem>
                    <MenuItem value="sqft">{t("products.units.sqft")}</MenuItem>
                    <MenuItem value="sqyd">{t("products.units.sqyd")}</MenuItem>
                    <MenuItem value="piece">{t("products.units.piece")}</MenuItem>
                    <MenuItem value="box">{t("products.units.box")}</MenuItem>
                    <MenuItem value="pack">{t("products.units.pack")}</MenuItem>
                    <MenuItem value="dozen">{t("products.units.dozen")}</MenuItem>
                    <MenuItem value="roll">{t("products.units.roll")}</MenuItem>
                    <MenuItem value="set">{t("products.units.set")}</MenuItem>
                  </Select>
                </FormControl>
              )}
              <Grid container spacing={2}>
                <Grid item size={{ xs: 6 }}>
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    label={t("products.costPrice")}
                    type="number"
                    inputProps={{ step: "0.01", min: "0" }}
                    value={formData.costPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, costPrice: e.target.value })
                    }
                  />
                </Grid>
                <Grid item size={{ xs: 6 }}>
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    label={t("products.sellingPrice")}
                    type="number"
                    inputProps={{ step: "0.01", min: "0" }}
                    value={formData.sellingPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, sellingPrice: e.target.value })
                    }
                  />
                </Grid>
              </Grid>
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("products.initialQuantity")}
                type="number"
                inputProps={{ 
                  min: "0", 
                  step: formData.productType === "fixed" ? "1" : "0.01" 
                }}
                value={formData.initialQuantity}
                onChange={(e) =>
                  setFormData({ ...formData, initialQuantity: e.target.value })
                }
                helperText={formData.productType === "variable" ? t("products.units." + formData.unitType) : ""}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>{t("common.cancel")}</Button>
              <Button type="submit" variant="contained">
                {selectedProduct ? t("common.save") : t("common.add")}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Container>
    </Box>
  );
}

export default ProductsPage;
