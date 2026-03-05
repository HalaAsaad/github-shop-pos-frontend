import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Fab,
  Zoom,
} from "@mui/material";
import {
  Search as SearchIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  ShoppingCart as CartIcon,
  CheckCircle as CheckCircleIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import {
  productService,
  saleService,
  customerService,
  creditLedgerService,
} from "../services/authService";
import Navbar from "../components/Navbar";

function POSPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [successDialog, setSuccessDialog] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [discount, setDiscount] = useState(0);
  const [customPrices, setCustomPrices] = useState({});
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [categoryPages, setCategoryPages] = useState({}); // Track current page for each category
  const [productsPerPage] = useState(8); // Products per page for categories
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [saleType, setSaleType] = useState("cash"); // cash, credit
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerSuggestions, setCustomerSuggestions] = useState([]);
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);
  const [creditDueDate, setCreditDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [paidAmount, setPaidAmount] = useState("");

  const shopId = user?.shopId;

  useEffect(() => {
    if (shopId) {
      loadProducts();
      loadCustomers();
    }
  }, [shopId]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAllProducts(shopId);
      const inStockProducts = data.filter((p) => p.quantity > 0);
      setProducts(inStockProducts);
      const uniqueCategories = [
        ...new Set(data.map((p) => p.category).filter(Boolean)),
      ];
      setCategories(uniqueCategories);
    } catch (err) {
      setError(t("products.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const loadCustomers = async () => {
    try {
      const data = await customerService.getAllCustomers(shopId);
      setCustomers(data);
    } catch (err) {
      console.error("Failed to load customers");
    }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.length > 0) {
      const suggestions = products
        .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5);
      setSearchSuggestions(suggestions);
      setShowSuggestions(true);
    } else {
      setSearchSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (productName) => {
    setSearchQuery(productName);
    setShowSuggestions(false);
    setSearchSuggestions([]);
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      !categoryFilter || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const productsByCategory = categories.reduce((acc, category) => {
    acc[category] = filteredProducts.filter((p) => p.category === category);
    return acc;
  }, {});

  const addToCart = (product) => {
    const existingItem = cart.find((item) => item.id === product.id);
    const isVariable = product.productType === "variable";
    const increment = isVariable ? 0.5 : 1;

    if (existingItem) {
      const newQuantity = isVariable
        ? parseFloat((existingItem.quantity + increment).toFixed(2))
        : existingItem.quantity + increment;
      if (newQuantity > product.quantity) {
        setError(t("pos.quantityExceeded"));
        setTimeout(() => setError(""), 3000);
        return;
      }
      updateQuantity(product.id, newQuantity);
    } else {
      setCart([
        ...cart,
        {
          ...product,
          quantity: isVariable ? 0.5 : 1,
          price: product.sellingPrice,
          stockQuantity: product.quantity,
        },
      ]);
    }
  };

  const updateQuantity = (productId, newQuantity) => {
    const product = products.find((p) => p.id === productId);
    const isVariable = product?.productType === "variable";

    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (newQuantity > product.quantity) {
      setError(t("pos.quantityExceeded"));
      setTimeout(() => setError(""), 3000);
      return;
    }

    setCart(
      cart.map((item) =>
        item.id === productId
          ? {
              ...item,
              quantity: isVariable
                ? parseFloat(newQuantity.toFixed(2))
                : newQuantity,
            }
          : item
      )
    );
  };

  const increaseQuantity = (productId) => {
    const cartItem = cart.find((item) => item.id === productId);
    const product = products.find((p) => p.id === productId);
    const isVariable = product?.productType === "variable";
    const increment = isVariable ? 0.5 : 1;

    if (cartItem) {
      const newQuantity = isVariable
        ? parseFloat((cartItem.quantity + increment).toFixed(2))
        : cartItem.quantity + increment;
      updateQuantity(productId, newQuantity);
    }
  };

  const decreaseQuantity = (productId) => {
    const cartItem = cart.find((item) => item.id === productId);
    const product = products.find((p) => p.id === productId);
    const isVariable = product?.productType === "variable";
    const decrement = isVariable ? 0.5 : 1;

    if (cartItem) {
      const newQuantity = isVariable
        ? parseFloat((cartItem.quantity - decrement).toFixed(2))
        : cartItem.quantity - decrement;
      updateQuantity(productId, newQuantity);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setCustomPrices({});
  };

  const updatePrice = (productId, newPrice) => {
    setCustomPrices({
      ...customPrices,
      [productId]: parseFloat(newPrice) || 0,
    });
    setCart(
      cart.map((item) =>
        item.id === productId
          ? { ...item, price: parseFloat(newPrice) || item.price }
          : item
      )
    );
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    return subtotal - discount;
  };

  const handleCustomerSearch = (e) => {
    const query = e.target.value;
    setCustomerSearch(query);

    if (query.length > 0) {
      const suggestions = customers
        .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5);
      setCustomerSuggestions(suggestions);
      setShowCustomerSuggestions(true);
    } else {
      setCustomerSuggestions([]);
      setShowCustomerSuggestions(false);
    }
  };

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.name);
    setShowCustomerSuggestions(false);
    setCustomerSuggestions([]);
  };

  const handleProcessSale = async () => {
    if (cart.length === 0) {
      setError(t("pos.selectProduct"));
      setTimeout(() => setError(""), 3000);
      return;
    }

    // Validate credit sale requires customer
    if (saleType === "credit" && !selectedCustomer) {
      setError(t("customers.selectCustomer"));
      setTimeout(() => setError(""), 3000);
      return;
    }

    try {
      setProcessing(true);
      const total = calculateTotal();
      const paid = saleType === "credit" ? parseFloat(paidAmount) || 0 : total;

      const saleData = {
        items: cart.map((item) => ({
          productId: item.id,
          productName: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        paymentMethod: saleType === "credit" ? "credit" : paymentMethod,
        discount,
        total,
        customerId: selectedCustomer?.id,
        customerName: selectedCustomer?.name,
        paidAmount: paid,
      };

      const response = await saleService.createSale(shopId, saleData);

      // If credit sale, create ledger entry
      if (saleType === "credit" && selectedCustomer) {
        await creditLedgerService.createCreditSale(shopId, {
          customerId: selectedCustomer.id,
          customerName: selectedCustomer.name,
          saleId: response.id,
          invoiceNumber: response.invoiceNumber,
          amount: total,
          paidAmount: paid,
          remainingAmount: total - paid,
          dueDate: new Date(creditDueDate).toISOString(),
          notes: `Credit sale - ${cart.length} items`,
        });
      }

      setLastSale(response);
      setSuccessDialog(true);
      clearCart();
      setSelectedCustomer(null);
      setCustomerSearch("");
      setPaidAmount("");
    } catch (err) {
      setError(err.response?.data?.message || t("sales.saleFailed"));
      setTimeout(() => setError(""), 5000);
    } finally {
      setProcessing(false);
    }
  };

  const handleNewTransaction = () => {
    setSuccessDialog(false);
    setLastSale(null);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleCategoryPageChange = (category, page) => {
    setCategoryPages((prev) => ({
      ...prev,
      [category]: page,
    }));
  };

  const getCategoryProducts = (category) => {
    const products = productsByCategory[category] || [];
    const currentPage = categoryPages[category] || 1;
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    return {
      products: products.slice(startIndex, endIndex),
      totalProducts: products.length,
      currentPage,
      totalPages: Math.ceil(products.length / productsPerPage),
    };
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
      {/* Print Styles */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .MuiDialog-paper {
              position: absolute;
              left: 50%;
              top: 0;
              transform: translateX(-50%);
              width: 80mm !important;
              max-width: 80mm !important;
              box-shadow: none !important;
              margin: 0 !important;
              padding: 0 !important;
              page-break-inside: avoid !important;
            }
            .MuiDialog-paper, .MuiDialog-paper * {
              visibility: visible;
            }
            .MuiDialog-paper .MuiDialogActions-root,
            .MuiDialog-paper .MuiDialogTitle-root {
              display: none !important;
            }
            .MuiDialog-paper .MuiDialogContent-root {
              padding: 4mm !important;
              margin: 0 !important;
            }
            .MuiDialog-paper .MuiTable-root {
              font-size: 9px;
            }
            .MuiDialog-paper .MuiTableCell-root {
              padding: 2px 4px !important;
            }
            .MuiDialog-paper .MuiTypography-root {
              font-size: 9px;
              margin: 0 !important;
            }
            .MuiDialog-paper .MuiBox-root {
              margin: 0 !important;
              padding: 2px 0 !important;
            }
            .MuiDialog-paper .MuiPaper-root {
              box-shadow: none !important;
              border: none !important;
            }
            .no-print {
              display: none !important;
            }
            @page {
              margin: 0;
              padding: 0;
              size: auto;
            }
          }
        `}
      </style>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1">
            {t("pos.title")}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Products Section */}
          <Grid item size={{ xs: 12, lg: 8, xl: 9 }}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item size={{ xs: 12, md: 8 }}>
                    <Box sx={{ position: "relative" }}>
                      <TextField
                        fullWidth
                        placeholder={t("pos.selectProduct")}
                        value={searchQuery}
                        onChange={handleSearchChange}
                        onFocus={() => {
                          if (searchQuery.length > 0) {
                            setShowSuggestions(true);
                          }
                        }}
                        onBlur={() =>
                          setTimeout(() => setShowSuggestions(false), 200)
                        }
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <SearchIcon />
                            </InputAdornment>
                          ),
                        }}
                      />
                      {showSuggestions && searchSuggestions.length > 0 && (
                        <Paper
                          sx={{
                            position: "absolute",
                            top: "100%",
                            left: 0,
                            right: 0,
                            zIndex: 1000,
                            maxHeight: 300,
                            overflow: "auto",
                            mt: 0.5,
                          }}
                        >
                          {searchSuggestions.map((product) => (
                            <MenuItem
                              key={product.id}
                              onClick={() =>
                                handleSuggestionClick(product.name)
                              }
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <Box
                                  component="img"
                                  src={
                                    product.image || "/product-placeholder.jpg"
                                  }
                                  alt={product.name}
                                  onError={(e) => {
                                    e.target.src = "/product-placeholder.jpg";
                                  }}
                                  sx={{
                                    width: 30,
                                    height: 30,
                                    objectFit: "cover",
                                    borderRadius: 1,
                                  }}
                                />
                                <Typography variant="body2">
                                  {product.name}
                                </Typography>
                              </Box>
                              <Chip
                                label={`${product.sellingPrice?.toFixed(2)} ${t(
                                  "common.currency"
                                )}`}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            </MenuItem>
                          ))}
                        </Paper>
                      )}
                    </Box>
                  </Grid>
                  <Grid item size={{ xs: 12, md: 4 }}>
                    <FormControl fullWidth>
                      <InputLabel>{t("products.filterByCategory")}</InputLabel>
                      <Select
                        value={categoryFilter}
                        label={t("products.filterByCategory")}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                      >
                        <MenuItem value="">
                          <em>{t("products.allCategories")}</em>
                        </MenuItem>
                        {categories.map((cat) => (
                          <MenuItem key={cat} value={cat}>
                            {cat}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>

                {/* Products by Category */}
                {categoryFilter ? (
                  <Grid container spacing={2}>
                    {filteredProducts.map((product) => {
                      const cartItem = cart.find(
                        (item) => item.id === product.id
                      );
                      const cartQty = cartItem?.quantity || 0;

                      return (
                        <Grid
                          item
                          size={{ xs: 6, sm: 4, md: 3 }}
                          key={product.id}
                        >
                          <Card
                            sx={{
                              cursor: "pointer",
                              "&:hover": {
                                boxShadow: 6,
                                transform: "translateY(-2px)",
                              },
                              border: "1px solid",
                              borderColor:
                                cartQty > 0 ? "success.main" : "divider",
                              transition: "all 0.2s",
                            }}
                            onClick={() => addToCart(product)}
                          >
                            <CardContent sx={{ p: 2 }}>
                              <Box
                                component="img"
                                src={
                                  product.image || "/product-placeholder.jpg"
                                }
                                alt={product.name}
                                onError={(e) => {
                                  e.target.src = "/product-placeholder.jpg";
                                }}
                                sx={{
                                  width: "100%",
                                  height: 100,
                                  objectFit: "contain",
                                  borderRadius: 2,
                                  mb: 1,
                                }}
                              />
                              <Box sx={{ position: "relative", mb: 1 }}>
                                <Typography
                                  variant="body2"
                                  noWrap
                                  fontWeight="medium"
                                >
                                  {product.name}
                                </Typography>
                                {product.productType === "variable" && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ display: "block", mt: 0.5 }}
                                  >
                                    {t(
                                      "products.units." +
                                        (product.unitType || "piece")
                                    )}
                                  </Typography>
                                )}
                                {cartQty > 0 && (
                                  <Chip
                                    label={`${t("pos.cart")}: ${cartQty}${
                                      product.productType === "variable"
                                        ? " " +
                                          t(
                                            "products.units." +
                                              (product.unitType || "piece")
                                          )
                                        : ""
                                    }`}
                                    size="small"
                                    color="success"
                                    sx={{
                                      position: "absolute",
                                      top: -8,
                                      right:
                                        i18n.language === "ar" ? "auto" : -8,
                                      left:
                                        i18n.language === "ar" ? -8 : "auto",
                                    }}
                                  />
                                )}
                              </Box>
                              <Typography
                                variant="h6"
                                color="primary"
                                sx={{ mt: 1 }}
                              >
                                {product.sellingPrice?.toFixed(2)}{" "}
                                {t("common.currency")}
                                {product.productType === "variable" && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    /
                                    {t(
                                      "products.units." +
                                        (product.unitType || "piece")
                                    )}
                                  </Typography>
                                )}
                              </Typography>
                              <Chip
                                label={`${t("pos.quantityAvailable")}: ${
                                  product.quantity
                                }${
                                  product.productType === "variable"
                                    ? " " +
                                      t(
                                        "products.units." +
                                          (product.unitType || "piece")
                                      )
                                    : ""
                                }`}
                                size="small"
                                sx={{ mt: 1 }}
                                color={
                                  product.quantity <= 10 ? "warning" : "success"
                                }
                                variant="outlined"
                              />
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })}
                    {filteredProducts.length === 0 && (
                      <Grid item size={{ xs: 12 }}>
                        <Typography
                          align="center"
                          color="text.secondary"
                          sx={{ py: 4 }}
                        >
                          {t("products.noProducts")}
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                ) : (
                  /* Show products grouped by category */
                  categories.map((category) => {
                    const {
                      products: categoryProducts,
                      totalProducts,
                      currentPage,
                      totalPages,
                    } = getCategoryProducts(category);

                    return (
                      <Box key={category} sx={{ mb: 3 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 2,
                            pb: 1,
                            borderBottom: 2,
                            borderColor: "primary.main",
                          }}
                        >
                          <Typography variant="h6">{category}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {totalProducts} {t("products.products")}
                          </Typography>
                        </Box>
                        <Grid container spacing={2}>
                          {categoryProducts.map((product) => {
                            const cartItem = cart.find(
                              (item) => item.id === product.id
                            );
                            const cartQty = cartItem?.quantity || 0;

                            return (
                              <Grid
                                item
                                size={{ xs: 6, sm: 4, md: 3 }}
                                key={product.id}
                              >
                                <Card
                                  sx={{
                                    cursor: "pointer",
                                    "&:hover": {
                                      boxShadow: 6,
                                      transform: "translateY(-2px)",
                                    },
                                    border: "1px solid",
                                    borderColor:
                                      cartQty > 0 ? "success.main" : "divider",
                                    transition: "all 0.2s",
                                  }}
                                  onClick={() => addToCart(product)}
                                >
                                  <CardContent sx={{ p: 1.5 }}>
                                    <Box
                                      component="img"
                                      src={
                                        product.image ||
                                        "/product-placeholder.jpg"
                                      }
                                      onError={(e) => {
                                        e.target.src =
                                          "/product-placeholder.jpg";
                                      }}
                                      alt={product.name}
                                      sx={{
                                        width: "100%",
                                        height: { xs: 80, sm: 100 },
                                        objectFit: "contain",
                                        borderRadius: 2,
                                        mb: 1,
                                      }}
                                    />
                                    <Box
                                      sx={{
                                        position: "relative",
                                        mb: 1,
                                        minHeight: 40,
                                      }}
                                    >
                                      <Typography
                                        variant="body2"
                                        noWrap
                                        fontWeight="medium"
                                        sx={{
                                          fontSize: {
                                            xs: "0.75rem",
                                            sm: "0.875rem",
                                          },
                                        }}
                                      >
                                        {product.name}
                                      </Typography>
                                      {product.productType === "variable" && (
                                        <Typography
                                          variant="caption"
                                          color="text.secondary"
                                          sx={{
                                            display: "block",
                                            mt: 0.5,
                                            fontSize: "0.65rem",
                                          }}
                                        >
                                          {t(
                                            "products.units." +
                                              (product.unitType || "piece")
                                          )}
                                        </Typography>
                                      )}
                                      {cartQty > 0 && (
                                        <Chip
                                          label={`${t("pos.cart")}: ${cartQty}${
                                            product.productType === "variable"
                                              ? " " +
                                                t(
                                                  "products.units." +
                                                    (product.unitType ||
                                                      "piece")
                                                )
                                              : ""
                                          }`}
                                          size="small"
                                          color="success"
                                          sx={{
                                            position: "absolute",
                                            top: -8,
                                            right:
                                              i18n.language === "ar"
                                                ? "auto"
                                                : -8,
                                            left:
                                              i18n.language === "ar"
                                                ? -8
                                                : "auto",
                                            fontSize: "0.65rem",
                                            height: 20,
                                          }}
                                        />
                                      )}
                                    </Box>
                                    <Typography
                                      variant="h6"
                                      color="primary"
                                      sx={{
                                        mt: 1,
                                        fontSize: {
                                          xs: "0.9rem",
                                          sm: "1.1rem",
                                        },
                                      }}
                                    >
                                      {product.sellingPrice?.toFixed(2)}{" "}
                                      {t("common.currency")}
                                      {product.productType === "variable" && (
                                        <Typography
                                          variant="caption"
                                          color="text.secondary"
                                          sx={{ fontSize: "0.7rem" }}
                                        >
                                          /
                                          {t(
                                            "products.units." +
                                              (product.unitType || "piece")
                                          )}
                                        </Typography>
                                      )}
                                    </Typography>
                                    <Chip
                                      label={`${t("pos.quantityAvailable")}: ${
                                        product.quantity
                                      }${
                                        product.productType === "variable"
                                          ? " " +
                                            t(
                                              "products.units." +
                                                (product.unitType || "piece")
                                            )
                                          : ""
                                      }`}
                                      size="small"
                                      sx={{ mt: 1, fontSize: "0.65rem" }}
                                      color={
                                        product.quantity <= 10
                                          ? "warning"
                                          : "success"
                                      }
                                      variant="outlined"
                                    />
                                  </CardContent>
                                </Card>
                              </Grid>
                            );
                          })}
                        </Grid>

                        {/* Pagination for category */}
                        {totalPages > 1 && (
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              gap: 1,
                              mt: 2,
                              mb: 1,
                            }}
                          >
                            <Button
                              size="small"
                              variant="outlined"
                              disabled={currentPage === 1}
                              onClick={() =>
                                handleCategoryPageChange(
                                  category,
                                  currentPage - 1
                                )
                              }
                            >
                              <KeyboardArrowDownIcon
                                sx={{
                                  transform:
                                    i18n.language === "ar"
                                      ? "rotate(90deg)"
                                      : "rotate(-90deg)",
                                }}
                              />
                            </Button>
                            <Typography variant="body2">
                              {currentPage} / {totalPages}
                            </Typography>
                            <Button
                              size="small"
                              variant="outlined"
                              disabled={currentPage === totalPages}
                              onClick={() =>
                                handleCategoryPageChange(
                                  category,
                                  currentPage + 1
                                )
                              }
                            >
                              <KeyboardArrowUpIcon
                                sx={{
                                  transform:
                                    i18n.language === "ar"
                                      ? "rotate(-90deg)"
                                      : "rotate(90deg)",
                                }}
                              />
                            </Button>
                          </Box>
                        )}
                      </Box>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Cart Section */}
          <Grid item size={{ xs: 12, lg: 4, xl: 3 }}>
            <Card sx={{ position: "sticky", top: 80 }}>
              <CardContent>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
                >
                  <CartIcon color="primary" fontSize="large" />
                  <Typography variant="h5">{t("pos.cart")}</Typography>
                  {cart.length > 0 && (
                    <Chip label={cart.length} size="small" color="primary" />
                  )}
                </Box>

                {cart.length === 0 ? (
                  <Box sx={{ textAlign: "center", py: 6 }}>
                    <CartIcon
                      sx={{
                        fontSize: 80,
                        color: "text.secondary",
                        opacity: 0.3,
                        mb: 2,
                      }}
                    />
                    <Typography variant="h6" color="text.secondary">
                      {t("pos.emptyCart")}
                    </Typography>
                  </Box>
                ) : (
                  <>
                    <TableContainer sx={{ maxHeight: 350 }}>
                      <Table size="small">
                        <TableHead
                          sx={{
                            position: "sticky",
                            top: 0,
                            bgcolor: "background.paper",
                          }}
                        >
                          <TableRow>
                            <TableCell>{t("products.name")}</TableCell>
                            <TableCell align="center">
                              {t("products.quantity")}
                            </TableCell>
                            <TableCell align="right">
                              {t("pos.lineTotal")}
                            </TableCell>
                            <TableCell align="right">
                              {t("common.actions")}
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {cart.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell>
                                <Typography
                                  variant="body2"
                                  fontWeight="medium"
                                  noWrap
                                >
                                  {item.name}
                                </Typography>
                                <TextField
                                  size="small"
                                  type="number"
                                  value={item.price}
                                  onChange={(e) =>
                                    updatePrice(item.id, e.target.value)
                                  }
                                  inputProps={{ step: "0.01", min: "0" }}
                                  sx={{
                                    width: 80,
                                    mt: 0.5,
                                    "& .MuiInputBase-input": { py: 0.5, px: 1 },
                                  }}
                                />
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
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => decreaseQuantity(item.id)}
                                    disabled={
                                      item.quantity <=
                                      (item.productType === "variable"
                                        ? 0.5
                                        : 1)
                                    }
                                  >
                                    <KeyboardArrowDownIcon fontSize="small" />
                                  </IconButton>
                                  <Box
                                    sx={{ minWidth: 60, textAlign: "center" }}
                                  >
                                    <TextField
                                      size="small"
                                      type="number"
                                      value={item.quantity}
                                      onChange={(e) => {
                                        const newValue =
                                          parseFloat(e.target.value) || 0;
                                        updateQuantity(item.id, newValue);
                                      }}
                                      inputProps={{
                                        step:
                                          item.productType === "variable"
                                            ? "0.01"
                                            : "1",
                                        min: "0",
                                      }}
                                      sx={{
                                        width: 60,
                                        "& .MuiInputBase-input": {
                                          py: 0.5,
                                          px: 1,
                                          textAlign: "center",
                                          fontSize: "0.875rem",
                                          fontWeight: "bold",
                                        },
                                      }}
                                    />
                                    {item.productType === "variable" && (
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t(
                                          "products.units." +
                                            (item.unitType || "piece")
                                        )}
                                      </Typography>
                                    )}
                                  </Box>
                                  <IconButton
                                    size="small"
                                    color="success"
                                    onClick={() => increaseQuantity(item.id)}
                                    disabled={
                                      item.quantity >= item.stockQuantity
                                    }
                                  >
                                    <KeyboardArrowUpIcon fontSize="small" />
                                  </IconButton>
                                </Box>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {t("pos.quantityAvailable")}:{" "}
                                  {item.stockQuantity}
                                  {item.productType === "variable" &&
                                    ` ${t(
                                      "products.units." +
                                        (item.unitType || "piece")
                                    )}`}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Typography variant="body2" fontWeight="bold">
                                  {(item.price * item.quantity).toFixed(2)}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => removeFromCart(item.id)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <Box sx={{ mt: 2 }}>
                      {/* Sale Type Selection */}
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          {t("creditLedger.saleType")}
                        </Typography>
                        <Box sx={{ display: "flex", gap: 2 }}>
                          <Button
                            variant={
                              saleType === "cash" ? "contained" : "outlined"
                            }
                            onClick={() => setSaleType("cash")}
                            fullWidth
                          >
                            {t("creditLedger.cashSale")}
                          </Button>
                          <Button
                            variant={
                              saleType === "credit" ? "contained" : "outlined"
                            }
                            onClick={() => setSaleType("credit")}
                            fullWidth
                          >
                            {t("creditLedger.creditSale")}
                          </Button>
                        </Box>
                      </Box>

                      {/* Customer Selection for Credit Sales */}
                      {saleType === "credit" && (
                        <Box sx={{ mb: 2, position: "relative" }}>
                          <TextField
                            fullWidth
                            size="small"
                            label={t("customers.selectCustomer")}
                            value={customerSearch}
                            onChange={handleCustomerSearch}
                            onFocus={() => {
                              if (customerSearch.length > 0) {
                                setShowCustomerSuggestions(true);
                              }
                            }}
                            onBlur={() =>
                              setTimeout(
                                () => setShowCustomerSuggestions(false),
                                200
                              )
                            }
                            required
                          />
                          {showCustomerSuggestions &&
                            customerSuggestions.length > 0 && (
                              <Paper
                                sx={{
                                  position: "absolute",
                                  top: "100%",
                                  left: 0,
                                  right: 0,
                                  zIndex: 1000,
                                  maxHeight: 200,
                                  overflow: "auto",
                                  mt: 0.5,
                                }}
                              >
                                {customerSuggestions.map((customer) => (
                                  <MenuItem
                                    key={customer.id}
                                    onClick={() =>
                                      handleCustomerSelect(customer)
                                    }
                                    sx={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                    }}
                                  >
                                    <Typography variant="body2">
                                      {customer.name}
                                    </Typography>
                                    <Box sx={{ display: "flex", gap: 1 }}>
                                      <Chip
                                        label={`${t(
                                          "customers.creditLimit"
                                        )}: ${customer.creditLimit || 0}`}
                                        size="small"
                                        variant="outlined"
                                      />
                                      <Chip
                                        label={`${t("customers.totalDebt")}: ${
                                          customer.totalDebt || 0
                                        }`}
                                        size="small"
                                        color={
                                          (customer.totalDebt || 0) >
                                          (customer.creditLimit || 1) * 0.8
                                            ? "error"
                                            : "success"
                                        }
                                      />
                                    </Box>
                                  </MenuItem>
                                ))}
                              </Paper>
                            )}
                          {selectedCustomer && (
                            <Box
                              sx={{
                                mt: 1,
                                p: 1,
                                bgcolor: "info.lighter",
                                borderRadius: 1,
                              }}
                            >
                              <Typography variant="caption" color="info.main">
                                {selectedCustomer.name} -{" "}
                                {t("customers.availableCredit")}:{" "}
                                <strong>
                                  {(
                                    selectedCustomer.availableCredit ||
                                    selectedCustomer.creditLimit -
                                      selectedCustomer.totalDebt
                                  ).toFixed(2)}
                                </strong>
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      )}

                      {/* Partial Payment for Credit Sales */}
                      {saleType === "credit" && (
                        <TextField
                          fullWidth
                          size="small"
                          label={t("creditLedger.paidAmount")}
                          type="number"
                          value={paidAmount}
                          onChange={(e) => setPaidAmount(e.target.value)}
                          inputProps={{ min: 0, step: "0.01" }}
                          sx={{ mb: 2 }}
                          helperText={`${t(
                            "creditLedger.remainingBalance"
                          )}: ${(
                            calculateTotal() - (parseFloat(paidAmount) || 0)
                          ).toFixed(2)}`}
                        />
                      )}

                      {/* Due Date for Credit Sales */}
                      {saleType === "credit" && (
                        <TextField
                          fullWidth
                          size="small"
                          label={t("creditLedger.dueDate")}
                          type="date"
                          value={creditDueDate}
                          onChange={(e) => setCreditDueDate(e.target.value)}
                          InputLabelProps={{ shrink: true }}
                          sx={{ mb: 2 }}
                        />
                      )}

                      {/* Payment Method for Cash Sales */}
                      {saleType === "cash" && (
                        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                          <InputLabel>{t("sales.paymentMethod")}</InputLabel>
                          <Select
                            value={paymentMethod}
                            label={t("sales.paymentMethod")}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                          >
                            <MenuItem value="cash">{t("sales.cash")}</MenuItem>
                            <MenuItem value="card">{t("sales.card")}</MenuItem>
                            <MenuItem value="credit">
                              {t("sales.credit")}
                            </MenuItem>
                          </Select>
                        </FormControl>
                      )}

                      <TextField
                        fullWidth
                        size="small"
                        label={t("sales.discount")}
                        type="number"
                        value={discount}
                        onChange={(e) =>
                          setDiscount(parseFloat(e.target.value) || 0)
                        }
                        inputProps={{ min: 0, step: "0.01" }}
                        sx={{ mb: 2 }}
                      />

                      <Paper
                        sx={{ p: 2, mb: 2, bgcolor: "background.default" }}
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
                          <Typography variant="body2" fontWeight="medium">
                            {calculateSubtotal().toFixed(2)}
                          </Typography>
                        </Box>
                        {discount > 0 && (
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
                            <Typography
                              variant="body2"
                              color="error"
                              fontWeight="medium"
                            >
                              -{discount.toFixed(2)}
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
                          <Typography variant="h6">
                            {t("sales.total")}:
                          </Typography>
                          <Typography
                            variant="h6"
                            color="primary"
                            fontWeight="bold"
                          >
                            {calculateTotal().toFixed(2)} {t("common.currency")}
                          </Typography>
                        </Box>
                      </Paper>

                      <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        onClick={handleProcessSale}
                        disabled={processing || cart.length === 0}
                        startIcon={
                          processing ? null : (
                            <CheckCircleIcon sx={{ margin: "0 8px" }} />
                          )
                        }
                        sx={{ mb: 1 }}
                      >
                        {processing
                          ? t("common.loading")
                          : t("pos.processSale")}
                      </Button>

                      <Button
                        fullWidth
                        variant="outlined"
                        color="error"
                        onClick={clearCart}
                        startIcon={<DeleteIcon sx={{ margin: "0 8px" }} />}
                      >
                        {t("pos.clearCart")}
                      </Button>
                    </Box>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Success Dialog */}
        <Dialog
          open={successDialog}
          onClose={handleNewTransaction}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckCircleIcon color="success" fontSize="large" />
              <Typography variant="h6">{t("common.success")}</Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography variant="h6" align="center" sx={{ mb: 1 }}>
              {t("sales.saleSaved")}
            </Typography>
            {lastSale && (
              <Paper
                variant="outlined"
                sx={{ p: 1, bgcolor: "background.default" }}
              >
                {/* Receipt Header */}
                <Box
                  sx={{
                    textAlign: "center",
                    mb: 1,
                    pb: 1,
                    borderBottom: 1,
                    borderColor: "divider",
                  }}
                >
                  <Typography variant="h6" fontWeight="bold">
                    {t("common.appName")}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t("pos.receipt")}
                  </Typography>
                </Box>

                {/* Invoice Info */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {t("sales.invoiceNumber")}:
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {lastSale.invoiceNumber || lastSale.id}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {t("sales.saleDate")}:
                  </Typography>
                  <Typography variant="body2">
                    {new Date(lastSale.createdAt).toLocaleDateString(
                      i18n.language === "ar" ? "ar-EG" : "en-US",
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {t("sales.seller")}:
                  </Typography>
                  <Typography variant="body2">
                    {lastSale.sellerName || "-"}
                  </Typography>
                </Box>

                {/* Products Table */}
                <TableContainer sx={{ mt: 1, mb: 1 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: "primary.main" }}>
                      <TableRow>
                        <TableCell sx={{ color: "white", py: 0.5 }}>
                          {t("products.name")}
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ color: "white", py: 0.5 }}
                        >
                          {t("products.quantity")}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{ color: "white", py: 0.5 }}
                        >
                          {t("products.price")}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{ color: "white", py: 0.5 }}
                        >
                          {t("pos.lineTotal")}
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {lastSale.items.map((item, index) => (
                        <TableRow key={index} hover>
                          <TableCell sx={{ py: 0.5 }}>
                            <Typography variant="body2" fontWeight="medium">
                              {item.productName || `#${item.productId}`}
                            </Typography>
                          </TableCell>
                          <TableCell align="center" sx={{ py: 1 }}>
                            <Typography variant="body2">
                              {item.quantity}
                            </Typography>
                          </TableCell>
                          <TableCell align="right" sx={{ py: 0.5 }}>
                            <Typography variant="body2">
                              {item.price?.toFixed(2)} {t("common.currency")}
                            </Typography>
                          </TableCell>
                          <TableCell align="right" sx={{ py: 0.5 }}>
                            <Typography variant="body2" fontWeight="medium">
                              {(item.price * item.quantity).toFixed(2)}{" "}
                              {t("common.currency")}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Totals */}
                <Box
                  sx={{
                    borderTop: 1,
                    borderColor: "divider",
                    pt: 1,
                    mt: 1,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {t("sales.subtotal")}:
                    </Typography>
                    <Typography variant="body2">
                      {lastSale.subtotal?.toFixed(2) ||
                        lastSale.total?.toFixed(2)}{" "}
                      {t("common.currency")}
                    </Typography>
                  </Box>
                  {lastSale.discount > 0 && (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {t("sales.discount")}:
                      </Typography>
                      <Typography variant="body2" color="error.main">
                        -{lastSale.discount.toFixed(2)} {t("common.currency")}
                      </Typography>
                    </Box>
                  )}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mt: 0.5,
                      pt: 0.5,
                      borderTop: 1,
                      borderColor: "divider",
                    }}
                  >
                    <Typography variant="body2" fontWeight="bold">
                      {t("sales.total")}:
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color="primary"
                    >
                      {lastSale.total?.toFixed(2)} {t("common.currency")}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mt: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {t("sales.paymentMethod")}:
                    </Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {t(`sales.${lastSale.paymentMethod}`)}
                    </Typography>
                  </Box>
                </Box>

                {/* Footer */}
                <Box
                  sx={{
                    textAlign: "center",
                    mt: 1,
                    pt: 1,
                    borderTop: 1,
                    borderColor: "divider",
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {t("common.thankYou")}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 0.5, fontWeight: "bold" }}
                  >
                    {t("common.appName")}
                  </Typography>
                </Box>
              </Paper>
            )}
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handlePrintReceipt}
              variant="outlined"
              startIcon={<CheckCircleIcon sx={{ margin: "0 5px" }} />}
            >
              {t("pos.printReceipt")}
            </Button>
            <Button
              onClick={handleNewTransaction}
              variant="contained"
              startIcon={<CartIcon sx={{ margin: "0 5px" }} />}
            >
              {t("pos.newTransaction")}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default POSPage;
