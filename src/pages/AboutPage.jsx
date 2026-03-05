import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Avatar,
  Button,
} from "@mui/material";
import {
  Store as StoreIcon,
  Security as SecurityIcon,
  TrendingUp as TrendingIcon,
  Support as SupportIcon,
} from "@mui/icons-material";
import PublicHeader from "../components/PublicHeader";
import LanguageSwitcher from "../components/LanguageSwitcher";

function AboutPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const features = [
    {
      icon: <StoreIcon />,
      title: t("about.multiTenant"),
      description: t("about.multiTenantDesc"),
    },
    {
      icon: <SecurityIcon />,
      title: t("about.secureAuth"),
      description: t("about.secureAuthDesc"),
    },
    {
      icon: <TrendingIcon />,
      title: t("about.salesTracking"),
      description: t("about.salesTrackingDesc"),
    },
    {
      icon: <SupportIcon />,
      title: t("about.inventory"),
      description: t("about.inventoryDesc"),
    },
  ];

  return (
    <Box sx={{ minHeight: "100vh" }}>
      {/* Header */}
      <PublicHeader />

      {/* Main Content */}
      <Container maxWidth="lg">
        <Box sx={{ py: 8 }}>
          <Paper elevation={3} sx={{ p: 4 }}>
            <Box sx={{ textAlign: "center", mb: 6 }}>
              <Typography
                variant="h3"
                component="h1"
                gutterBottom
                color="primary"
              >
                {t("common.appName")}
              </Typography>
              <Typography variant="h6" color="text.secondary" paragraph>
                {t("about.tagline")}
              </Typography>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ maxWidth: 800, mx: "auto" }}
              >
                {t("about.description")}
              </Typography>
            </Box>

            <Grid container spacing={4} sx={{ mb: 6 }}>
              {features.map((feature, index) => (
                <Grid item size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                  <Card sx={{ height: "100%", textAlign: "center" }}>
                    <CardContent>
                      <Avatar
                        sx={{
                          bgcolor: "primary.main",
                          width: 56,
                          height: 56,
                          mx: "auto",
                          mb: 2,
                        }}
                      >
                        {feature.icon}
                      </Avatar>
                      <Typography variant="h6" gutterBottom>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Paper
              variant="outlined"
              sx={{
                p: 4,
                bgcolor: "background.default",
                textAlign: "center",
              }}
            >
              <Typography variant="h5" gutterBottom>
                {t("about.readyToStart")}
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                {t("about.readyToStartDesc")}
              </Typography>
              <Box sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate("/register")}
                  sx={{ mr: 2 }}
                >
                  {t("auth.createAccount")}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate("/login")}
                >
                  {t("auth.signIn")}
                </Button>
              </Box>
            </Paper>
          </Paper>
        </Box>
      </Container>

      {/* Footer */}
      <Paper
        variant="outlined"
        sx={{
          py: 4,
          textAlign: "center",
          borderTop: "none",
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} {t("common.appName")}.{" "}
              {t("landing.allRightsReserved")}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <LanguageSwitcher />
              <Box>
                <Button
                  size="small"
                  onClick={() => navigate("/about")}
                  sx={{ mx: 1 }}
                >
                  {t("nav.about")}
                </Button>
                <Button
                  size="small"
                  onClick={() => navigate("/contact")}
                  sx={{ mx: 1 }}
                >
                  {t("nav.contact")}
                </Button>
              </Box>
            </Box>
          </Box>
        </Container>
      </Paper>
    </Box>
  );
}

export default AboutPage;
