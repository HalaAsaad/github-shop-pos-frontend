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
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Category as CategoryIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { categoryService } from "../services/authService";
import Pagination from "../components/Pagination";
import Navbar from "../components/Navbar";

const ROWS_PER_PAGE = 10;

function CategoriesPage() {
  const { t } = useTranslation();
  const { user, isAdmin, isOwner } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "#1976d2",
  });

  const shopId = user?.shopId;

  useEffect(() => {
    if (shopId) {
      loadCategories();
    }
  }, [shopId]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryService.getCategoriesWithProductCount(shopId);
      setCategories(data);
    } catch (err) {
      setError(t("categories.failedToLoad"));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (category = null) => {
    if (category) {
      setSelectedCategory(category);
      setFormData({
        name: category.name,
        description: category.description || "",
        color: category.color || "#1976d2",
      });
    } else {
      setSelectedCategory(null);
      setFormData({
        name: "",
        description: "",
        color: "#1976d2",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCategory(null);
    setFormData({
      name: "",
      description: "",
      color: "#1976d2",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedCategory) {
        await categoryService.updateCategory(
          shopId,
          selectedCategory.id,
          formData
        );
      } else {
        await categoryService.createCategory(shopId, formData);
      }
      handleCloseDialog();
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || t("categories.operationFailed"));
    }
  };

  const handleDelete = async (id) => {
    try {
      await categoryService.deleteCategory(shopId, id);
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || t("categories.failedToDelete"));
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCategories.length / ROWS_PER_PAGE);
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const totalProducts = categories.reduce(
    (sum, c) => sum + (c.productCount || 0),
    0
  );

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
                {t("categories.title")}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Chip
                  label={`${t("common.total")}: ${categories.length}`}
                  color="primary"
                  size="small"
                />
                <Chip
                  label={`${t("products.products")}: ${totalProducts}`}
                  color="secondary"
                  size="small"
                />
              </Box>
            </Box>
            {(isAdmin() || isOwner()) && (
              <Button
                variant="contained"
                startIcon={<AddIcon sx={{ margin: "0 5px" }} />}
                onClick={() => handleOpenDialog()}
                size="large"
              >
                {t("categories.addCategory")}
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
                    {t("categories.name")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("categories.description")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("categories.color")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("products.products")}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "white" }}>
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedCategories.map((category) => (
                  <TableRow
                    key={category.id}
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
                          sx={{ bgcolor: category.color || "primary.main" }}
                        >
                          <CategoryIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {category.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {category.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" color="text.secondary">
                        {category.description || "-"}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                          justifyContent: "center",
                        }}
                      >
                        <Box
                          sx={{
                            width: 24,
                            height: 24,
                            borderRadius: "50%",
                            bgcolor: category.color || "primary.main",
                            border: "1px solid rgba(0,0,0,0.2)",
                          }}
                        />
                        <Typography variant="caption">
                          {category.color}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={category.productCount || 0}
                        size="small"
                        color={
                          category.productCount > 0 ? "primary" : "default"
                        }
                        variant={
                          category.productCount > 0 ? "filled" : "outlined"
                        }
                      />
                    </TableCell>
                    <TableCell align="center">
                      {(isAdmin() || isOwner()) && (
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
                            onClick={() => handleOpenDialog(category)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(category.id)}
                            disabled={category.productCount > 0}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedCategories.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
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
            {paginatedCategories.map((category) => (
              <Grid item size={{ xs: 12 }} key={category.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: "flex", gap: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: category.color || "primary.main",
                          width: 56,
                          height: 56,
                          flexShrink: 0,
                        }}
                      >
                        <CategoryIcon />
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
                              {category.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              ID: {category.id}
                            </Typography>
                          </Box>
                          <Chip
                            label={category.productCount || 0}
                            size="small"
                            color={
                              category.productCount > 0 ? "primary" : "default"
                            }
                          />
                        </Box>

                        <Box sx={{ mt: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            {category.description || "-"}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            mt: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Box
                            sx={{
                              width: 20,
                              height: 20,
                              borderRadius: "50%",
                              bgcolor: category.color || "primary.main",
                              border: "1px solid rgba(0,0,0,0.2)",
                            }}
                          />
                          <Typography variant="caption">
                            {category.color}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            mt: 2,
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {(isAdmin() || isOwner()) && (
                            <>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenDialog(category)}
                              >
                                <EditIcon />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDelete(category.id)}
                                disabled={category.productCount > 0}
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
            {paginatedCategories.length === 0 && (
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
          totalRows={filteredCategories.length}
        />

        {/* Category Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              {selectedCategory
                ? t("categories.editCategory")
                : t("categories.createCategory")}
            </DialogTitle>
            <DialogContent>
              <TextField
                margin="normal"
                required
                fullWidth
                label={t("categories.name")}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
              <TextField
                margin="normal"
                fullWidth
                label={t("categories.description")}
                multiline
                rows={2}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
              <TextField
                margin="normal"
                required
                fullWidth
                type="color"
                label={t("categories.color")}
                value={formData.color}
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
                InputLabelProps={{ shrink: true }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>{t("common.cancel")}</Button>
              <Button type="submit" variant="contained">
                {selectedCategory ? t("common.save") : t("common.add")}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Container>
    </Box>
  );
}

export default CategoriesPage;
