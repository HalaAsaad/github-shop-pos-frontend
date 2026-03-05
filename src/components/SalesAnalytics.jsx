import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Paper,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Warning as WarningIcon,
  ShoppingCart as CartIcon,
  AttachMoney as MoneyIcon,
  People as PeopleIcon,
} from "@mui/icons-material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { useAuth } from "../contexts/AuthContext";
import { analyticsService, productService } from "../services/authService";

const COLORS = [
  "#FF6B00",
  "#0066CC",
  "#28A745",
  "#FFC107",
  "#DC3545",
  "#17A2B8",
  "#6F42C1",
  "#E83E8C",
  "#20C997",
  "#FD7E14",
];

function SalesAnalytics() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const shopId = user?.shopId;

  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("7");
  const [dashboardStats, setDashboardStats] = useState(null);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [hourlyData, setHourlyData] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [profitData, setProfitData] = useState(null);
  const [customerHistory, setCustomerHistory] = useState([]);

  useEffect(() => {
    if (shopId) {
      loadAnalytics();
    }
  }, [shopId, period]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [
        stats,
        lowStock,
        top,
        categories,
        hourly,
        daily,
        profits,
        customers,
      ] = await Promise.all([
        analyticsService.getDashboardStats(shopId),
        analyticsService.getLowStockProducts(shopId, 10),
        analyticsService.getTopSellingProducts(shopId, 10, parseInt(period)),
        analyticsService.getSalesByCategory(shopId, parseInt(period)),
        analyticsService.getHourlySales(shopId, 7),
        analyticsService.getDailySales(shopId, parseInt(period)),
        analyticsService.getProfitMargins(shopId, parseInt(period)),
        analyticsService.getCustomerPurchaseHistory(shopId, null, 10),
      ]);

      setDashboardStats(stats);
      setLowStockProducts(lowStock);
      setTopProducts(top);
      setCategoryData(categories);
      setHourlyData(hourly);
      setDailyData(daily);
      setProfitData(profits);
      setCustomerHistory(customers);
    } catch (err) {
      console.error("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = (product) => {
    if (product.quantity <= 0)
      return { label: t("analytics.stockOut"), color: "error" };
    if (product.quantity <= 5)
      return { label: t("analytics.stockCritical"), color: "error" };
    return { label: t("analytics.stockLow"), color: "warning" };
  };

  const renderTodayVsYesterdayCard = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t("analytics.todayVsYesterday")}
        </Typography>
        <Grid container spacing={3}>
          <Grid item size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar sx={{ bgcolor: "success.light", width: 56, height: 56 }}>
                <MoneyIcon sx={{ color: "success.main" }} />
              </Avatar>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  {t("analytics.revenue")}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography variant="h5" fontWeight="bold">
                    {dashboardStats?.todayRevenue.toFixed(2) || "0.00"}
                  </Typography>
                  {dashboardStats?.revenueChange >= 0 ? (
                    <Chip
                      icon={<TrendingUpIcon />}
                      label={`+${dashboardStats?.revenueChange}%`}
                      size="small"
                      color="success"
                    />
                  ) : (
                    <Chip
                      icon={<TrendingDownIcon />}
                      label={`${dashboardStats?.revenueChange}%`}
                      size="small"
                      color="error"
                    />
                  )}
                </Box>
              </Box>
            </Box>
          </Grid>
          <Grid item size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar sx={{ bgcolor: "info.light", width: 56, height: 56 }}>
                <CartIcon sx={{ color: "info.main" }} />
              </Avatar>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  {t("analytics.orders")}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography variant="h5" fontWeight="bold">
                    {dashboardStats?.todayOrders || 0}
                  </Typography>
                  {dashboardStats?.ordersChange >= 0 ? (
                    <Chip
                      icon={<TrendingUpIcon />}
                      label={`+${dashboardStats?.ordersChange}%`}
                      size="small"
                      color="success"
                    />
                  ) : (
                    <Chip
                      icon={<TrendingDownIcon />}
                      label={`${dashboardStats?.ordersChange}%`}
                      size="small"
                      color="error"
                    />
                  )}
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderLowStockCard = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Typography variant="h6">
            {t("analytics.lowStockAlerts")}
          </Typography>
          <Chip
            label={lowStockProducts.length}
            color={lowStockProducts.length > 5 ? "error" : "warning"}
          />
        </Box>
        {lowStockProducts.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            {t("analytics.noData")}
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("products.name")}</TableCell>
                  <TableCell align="right">{t("inventory.currentStock")}</TableCell>
                  <TableCell align="right">{t("common.status")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lowStockProducts.map((product) => {
                  const status = getStockStatus(product);
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Avatar
                            variant="rounded"
                            src={product.image}
                            sx={{ width: 32, height: 32 }}
                          >
                            {product.name.charAt(0)}
                          </Avatar>
                          <Typography variant="body2" fontWeight="medium">
                            {product.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          fontWeight="bold"
                          color={product.quantity <= 5 ? "error" : "warning"}
                        >
                          {product.quantity}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          label={status.label}
                          color={status.color}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );

  const renderTopProductsCard = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t("analytics.topSellingProducts")}
        </Typography>
        {topProducts.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            {t("analytics.noData")}
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("common.rank")}</TableCell>
                  <TableCell>{t("products.name")}</TableCell>
                  <TableCell align="right">{t("analytics.quantitySold")}</TableCell>
                  <TableCell align="right">{t("sales.revenue")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topProducts.slice(0, 5).map((product, index) => (
                  <TableRow key={product.productId}>
                    <TableCell>
                      <Chip
                        label={`#${index + 1}`}
                        size="small"
                        color={index === 0 ? "success" : "default"}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Avatar
                          variant="rounded"
                          src={product.image}
                          sx={{ width: 32, height: 32 }}
                        >
                          {product.productName.charAt(0)}
                        </Avatar>
                        <Typography variant="body2" fontWeight="medium">
                          {product.productName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        {product.quantitySold}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium" color="success.main">
                        {product.revenue.toFixed(2)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );

  const renderCategoryPieChart = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t("analytics.salesByCategory")}
        </Typography>
        {categoryData.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            {t("analytics.noData")}
          </Typography>
        ) : (
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="sales"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const renderHourlyHeatmap = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t("analytics.hourlySales")}
        </Typography>
        {hourlyData.every((h) => h.orders === 0) ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            {t("analytics.noData")}
          </Typography>
        ) : (
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="orders" fill="#FF6B00" name={t("analytics.orders")} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const renderDailySalesChart = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t("analytics.salesTrend")}
        </Typography>
        {dailyData.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            {t("analytics.noData")}
          </Typography>
        ) : (
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#FF6B00"
                  strokeWidth={2}
                  name={t("analytics.revenue")}
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke="#28A745"
                  strokeWidth={2}
                  name={t("analytics.profit")}
                />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const renderProfitMarginsCard = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t("analytics.profitMargins")}
        </Typography>
        {!profitData ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            {t("analytics.noData")}
          </Typography>
        ) : (
          <Grid container spacing={3}>
            <Grid item size={{ xs: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">
                {t("analytics.totalRevenue")}
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="success.main">
                {profitData.totalRevenue.toFixed(2)}
              </Typography>
            </Grid>
            <Grid item size={{ xs: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">
                {t("inventory.totalValue")}
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="error.main">
                {profitData.totalCost.toFixed(2)}
              </Typography>
            </Grid>
            <Grid item size={{ xs: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">
                {t("inventory.totalProducts")}
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="primary.main">
                {profitData.totalProfit.toFixed(2)}
              </Typography>
            </Grid>
            <Grid item size={{ xs: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">
                {t("analytics.avgMargin")}
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="info.main">
                {profitData.avgMargin}%
              </Typography>
            </Grid>
          </Grid>
        )}
      </CardContent>
    </Card>
  );

  const renderCustomerHistoryCard = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t("analytics.customerHistory")}
        </Typography>
        {customerHistory.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            {t("analytics.noData")}
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("customers.name")}</TableCell>
                  <TableCell align="right">{t("analytics.totalOrders")}</TableCell>
                  <TableCell align="right">{t("analytics.totalSpent")}</TableCell>
                  <TableCell align="right">{t("sales.lastPurchase")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customerHistory.map((customer) => (
                  <TableRow key={customer.customerId}>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Avatar sx={{ bgcolor: "primary.main" }}>
                          {customer.customerName.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {customer.customerName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {customer.phone}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        {customer.totalOrders}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium" color="success.main">
                        {customer.totalSpent.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="caption" color="text.secondary">
                        {new Date(customer.lastPurchase).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <Typography>{t("common.loading")}</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Period Selector */}
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Typography variant="h5" fontWeight="bold">
          {t("analytics.title")}
        </Typography>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>{t("analytics.selectPeriod")}</InputLabel>
          <Select
            value={period}
            label={t("analytics.selectPeriod")}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <MenuItem value="7">{t("analytics.last7Days")}</MenuItem>
            <MenuItem value="30">{t("analytics.last30Days")}</MenuItem>
            <MenuItem value="90">{t("analytics.lastMonth")}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Today vs Yesterday */}
      {renderTodayVsYesterdayCard()}

      {/* Main Analytics Grid */}
      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item size={{ xs: 12, lg: 8 }}>
          {renderDailySalesChart()}
          {renderCategoryPieChart()}
          {renderHourlyHeatmap()}
        </Grid>

        {/* Right Column */}
        <Grid item size={{ xs: 12, lg: 4 }}>
          {renderLowStockCard()}
          {renderTopProductsCard()}
          {renderProfitMarginsCard()}
          {renderCustomerHistoryCard()}
        </Grid>
      </Grid>
    </Box>
  );
}

export default SalesAnalytics;
