import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  Container,
  Avatar,
  Button,
  Tooltip,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Store as StoreIcon,
  PointOfSale as PointOfSaleIcon,
  Inventory as InventoryIcon,
  Receipt as ReceiptIcon,
  Logout as LogoutIcon,
  Language as LanguageIcon,
  Home as HomeIcon,
  Info as InfoIcon,
  ContactMail as ContactMailIcon,
  Category as CategoryIcon,
  Payment as PaymentIcon,
  Analytics as AnalyticsIcon,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import LanguageSwitcher from "./LanguageSwitcher";

const publicNavItems = [
  { path: "/", label: "nav.home", icon: <HomeIcon /> },
  { path: "/about", label: "nav.about", icon: <InfoIcon /> },
  { path: "/contact", label: "nav.contact", icon: <ContactMailIcon /> },
];

const authenticatedNavItems = [
  {
    path: "/dashboard",
    label: "dashboard.title",
    icon: <DashboardIcon />,
    roles: ["ADMIN", "OWNER", "EMPLOYEE"],
  },
  {
    path: "/users",
    label: "dashboard.users",
    icon: <PeopleIcon />,
    roles: ["ADMIN"],
  },
  {
    path: "/shops",
    label: "dashboard.shops",
    icon: <StoreIcon />,
    roles: ["ADMIN", "OWNER"],
  },
  {
    path: "/employees",
    label: "dashboard.employees",
    icon: <PeopleIcon />,
    roles: ["ADMIN", "OWNER"],
  },
  {
    path: "/products",
    label: "dashboard.products_title",
    icon: <PointOfSaleIcon />,
    roles: ["OWNER", "ADMIN"],
  },
  {
    path: "/categories",
    label: "dashboard.categories",
    icon: <CategoryIcon />,
    roles: ["OWNER", "ADMIN"],
  },
  {
    path: "/inventory",
    label: "dashboard.inventory",
    icon: <InventoryIcon />,
    roles: ["OWNER"],
  },
  {
    path: "/pos",
    label: "dashboard.posTerminal",
    icon: <PointOfSaleIcon />,
    roles: ["OWNER", "EMPLOYEE"],
  },
  {
    path: "/sales",
    label: "dashboard.sales",
    icon: <ReceiptIcon />,
    roles: ["OWNER"],
  },
  {
    path: "/analytics",
    label: "analytics.title",
    icon: <AnalyticsIcon />,
    roles: ["OWNER", "ADMIN"],
  },
  {
    path: "/credit-ledger",
    label: "creditLedger.title",
    icon: <PaymentIcon />,
    roles: ["OWNER", "ADMIN"],
  },
  {
    path: "/payments",
    label: "dashboard.payments",
    icon: <PaymentIcon />,
    roles: ["OWNER"],
  },
  {
    path: "/admin/payments",
    label: "dashboard.adminPayments",
    icon: <PaymentIcon />,
    roles: ["ADMIN"],
  },
];

function Navbar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated, hasRole } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
    handleCloseUserMenu();
  };

  const handleNavClick = (path) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const filteredNavItems = authenticatedNavItems.filter((item) =>
    item.roles.some((role) => hasRole(role))
  );

  const currentNavItems = isAuthenticated ? filteredNavItems : publicNavItems;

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

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: "center" }}>
      <Box sx={{ my: 2 }}>
        <Typography variant="h6" component="div" sx={{ fontWeight: "bold" }}>
          {t("common.appName")}
        </Typography>
      </Box>
      <Divider />
      <List>
        {currentNavItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => handleNavClick(item.path)}
            >
              <ListItemIcon sx={{ minWidth: 45, marginRight: 1 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={t(item.label)} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      {isAuthenticated && (
        <>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton>
                <ListItemIcon sx={{ minWidth: 40, marginRight: 1 }}>
                  <LanguageIcon />
                </ListItemIcon>
                <ListItemText>
                  <LanguageSwitcher />
                </ListItemText>
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout}>
                <ListItemIcon sx={{ minWidth: 40, marginRight: 1 }}>
                  <LogoutIcon />
                </ListItemIcon>
                <ListItemText primary={t("auth.signOut")} />
              </ListItemButton>
            </ListItem>
          </List>
        </>
      )}
    </Box>
  );

  return (
    <>
      <AppBar component="nav" elevation={2} sx={{ bgcolor: "#FF6B00" }}>
        <Container maxWidth="xl" sx={{ overflowX: "auto" }}>
          <Toolbar disableGutters>
            {/* Mobile Menu Icon */}
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 1, ml: 1 }}
              >
                <MenuIcon />
              </IconButton>
            )}

            {/* Logo - Desktop */}
            {!isMobile && (
              <>
                <Box
                  component="img"
                  src="/Logo.png"
                  alt="Shop POS Logo"
                  sx={{
                    height: { xs: 40, sm: 50 },
                    width: "auto",
                    borderRadius: "5px",
                    objectFit: "contain",
                    cursor: "pointer",
                    mr: 4,
                    ml: 1,
                  }}
                  onClick={() =>
                    handleNavClick(isAuthenticated ? "/dashboard" : "/")
                  }
                />
                {/* <Typography
                  variant="h6"
                  noWrap
                  onClick={() =>
                    handleNavClick(isAuthenticated ? "/dashboard" : "/")
                  }
                  sx={{
                    mr: 4,
                    ml: 1,
                    display: "flex",
                    fontWeight: "bold",
                    color: "inherit",
                    textDecoration: "none",
                    cursor: "pointer",
                  }}
                >
                  {t("common.appName")}
                </Typography> */}
              </>
            )}

            {/* Desktop Navigation */}
            {!isMobile && (
              <Box sx={{ flexGrow: 1, display: "flex", gap: 1 }}>
                {currentNavItems.map((item) => (
                  <Button
                    key={item.path}
                    onClick={() => handleNavClick(item.path)}
                    startIcon={item.icon}
                    variant={
                      location.pathname === item.path ? "contained" : "text"
                    }
                    sx={{
                      color: "inherit",
                      whiteSpace: "nowrap",
                      "& .MuiButton-startIcon": {
                        marginRight: 1,
                        marginLeft: 1,
                      },
                      "&:hover": {
                        backgroundColor: "rgba(255, 255, 255, 0.1)",
                      },
                    }}
                  >
                    {t(item.label)}
                  </Button>
                ))}
              </Box>
            )}

            {/* Right Side */}
            <Box
              sx={{
                flexGrow: 0,
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              {/* Language Switcher - Desktop */}
              {!isMobile && <LanguageSwitcher />}

              {/* Auth Buttons or User Menu */}
              {isAuthenticated ? (
                <>
                  <Tooltip title={user?.name || "User"}>
                    <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                      <Avatar sx={{ bgcolor: "secondary.main" }}>
                        {user?.name?.charAt(0) || "U"}
                      </Avatar>
                    </IconButton>
                  </Tooltip>
                  <Menu
                    sx={{ mt: "45px" }}
                    id="menu-appbar"
                    anchorEl={anchorElUser}
                    anchorOrigin={{ vertical: "top", horizontal: "right" }}
                    keepMounted
                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                    open={Boolean(anchorElUser)}
                    onClose={handleCloseUserMenu}
                  >
                    <Box sx={{ px: 2, py: 1 }}>
                      <Typography variant="body2">{user?.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {user?.email}
                      </Typography>
                      <Chip
                        label={t(`roles.${user?.role?.toLowerCase()}`)}
                        color={getRoleBadge()}
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    </Box>
                    <Divider />
                    <MenuItem onClick={handleLogout}>
                      <ListItemIcon>
                        <LogoutIcon fontSize="small" />
                      </ListItemIcon>
                      {t("auth.signOut")}
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <>
                  <Button
                    color="inherit"
                    onClick={() => handleNavClick("/login")}
                  >
                    {t("auth.signIn")}
                  </Button>
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => handleNavClick("/register")}
                  >
                    {t("auth.createAccount")}
                  </Button>
                </>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Box component="nav">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: 280 },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Toolbar spacer */}
      <Toolbar />
    </>
  );
}

export default Navbar;
