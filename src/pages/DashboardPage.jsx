import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Container,
  Avatar,
  Tab,
  Tabs,
  Paper,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Store as StoreIcon,
  ShoppingCart as CartIcon,
  Inventory as InventoryIcon,
  PointOfSale as PointOfSaleIcon,
  Receipt as ReceiptIcon,
  Category as CategoryIcon,
  Payment as PaymentIcon,
  Analytics as AnalyticsIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../contexts/NotificationContext";
import RoleGuard from "../components/RoleGuard";
import NotificationBar from "../components/NotificationBar";
import Navbar from "../components/Navbar";
import SalesAnalytics from "../components/SalesAnalytics";
import { useState } from "react";

function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isOwner } = useAuth();
  const [activeTab, setActiveTab] = useState(0);

  const getRoleBadge = () => {
    const role = user?.role;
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

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Payment Notifications for Owners */}
        {isOwner() && <NotificationBar />}

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(e, val) => setActiveTab(val)}
            sx={{ borderBottom: 1, borderColor: "divider" }}
          >
            <Tab label={t("analytics.dashboard")} />
            <Tab label={t("analytics.reports")} />
          </Tabs>
        </Paper>

        {/* Dashboard Tab */}
        {activeTab === 0 && (
          <>

        <Grid container spacing={3}>
          <Grid item size={{ xs: 12 }}>
            <Card>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  {t("dashboard.welcomeBack")},{" "}
                  {user?.name || t("common.welcome")}!
                </Typography>
                <Typography color="text.secondary">
                  {t("dashboard.loggedInAs")}{" "}
                  {t(`roles.${user?.role?.toLowerCase() || "user"}`)}.
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Admin Only - Users */}
          <RoleGuard roles={["ADMIN"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/users")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "primary.main" }}>
                      <PeopleIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.users")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("dashboard.manageUsers")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner & Admin - Shops */}
          <RoleGuard roles={["OWNER", "ADMIN"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/shops")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "secondary.main" }}>
                      <StoreIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.shops")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("dashboard.manageShops")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner & Admin - Employees */}
          <RoleGuard roles={["OWNER", "ADMIN"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/employees")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "success.main" }}>
                      <PeopleIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.employees")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("dashboard.manageEmployees")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner Only - Products */}
          <RoleGuard roles={["OWNER"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/products")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "info.main" }}>
                      <PointOfSaleIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.products_title")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("dashboard.manageProducts")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner Only - Categories */}
          <RoleGuard roles={["OWNER"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/categories")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "secondary.main" }}>
                      <CategoryIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.categories")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("dashboard.manageCategories")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner Only - Inventory */}
          <RoleGuard roles={["OWNER"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/inventory")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "warning.main" }}>
                      <InventoryIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.inventory")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("dashboard.manageInventory")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner & Employee - POS */}
          <RoleGuard roles={["OWNER", "EMPLOYEE"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ cursor: "pointer" }} onClick={() => navigate("/pos")}>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "success.main" }}>
                      <CartIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.posTerminal")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("dashboard.pointOfSale")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner & Admin - Credit Ledger */}
          <RoleGuard roles={["OWNER", "ADMIN"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/credit-ledger")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "info.main" }}>
                      <PaymentIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("creditLedger.title")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("creditLedger.outstandingDebts")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner & Admin - Analytics */}
          <RoleGuard roles={["OWNER", "ADMIN"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/analytics")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "secondary.main" }}>
                      <AnalyticsIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("analytics.title")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("analytics.reports")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner Only - Sales */}
          <RoleGuard roles={["OWNER"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/sales")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "primary.main" }}>
                      <ReceiptIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.sales")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("dashboard.viewSales")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Owner Only - Payments */}
          <RoleGuard roles={["OWNER"]}>
            <Grid item size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/payments")}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "success.main" }}>
                      <PaymentIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {t("dashboard.payments")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("payments.monthlySubscription")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </RoleGuard>

          {/* Stats Cards */}
          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" color="primary">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("dashboard.todaysSales")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" color="secondary">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("dashboard.totalOrders")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" color="success.main">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("dashboard.products")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" color="info.main">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("dashboard.customers")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        </>
        )}

        {/* Analytics Reports Tab */}
        {activeTab === 1 && (
          <SalesAnalytics />
        )}
      </Container>
    </Box>
  );
}

export default DashboardPage;
