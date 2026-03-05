import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Paper,
} from "@mui/material";
import {
  Store as StoreIcon,
  PersonAdd as PersonAddIcon,
  Info as InfoIcon,
  ContactMail as ContactMailIcon,
} from "@mui/icons-material";
import PublicHeader from "../components/PublicHeader";
import LanguageSwitcher from "../components/LanguageSwitcher";

function LandingPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const features = [
    {
      icon: <StoreIcon />,
      title: t("landing.manageShops"),
      description: t("landing.manageShopsDesc"),
    },
    {
      icon: <PersonAddIcon />,
      title: t("landing.employeeMgmt"),
      description: t("landing.employeeMgmtDesc"),
    },
    {
      icon: <InfoIcon />,
      title: t("landing.productMgmt"),
      description: t("landing.productMgmtDesc"),
    },
    {
      icon: <ContactMailIcon />,
      title: t("landing.posSystem"),
      description: t("landing.posSystemDesc"),
    },
  ];

  return (
    <Box sx={{ minHeight: "100vh" }}>
      {/* Header */}
      <PublicHeader />

      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: "background.default",
          py: 10,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 8 }}>
            <Typography
              variant="h2"
              component="h1"
              gutterBottom
              color="primary"
            >
              {t("landing.heroTitle")}
            </Typography>
            <Typography variant="h5" color="text.secondary">
              {t("landing.heroSubtitle")}
            </Typography>
            <Box sx={{ mt: 4 }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate("/register")}
                sx={{ mr: 2 }}
              >
                {t("landing.getStarted")}
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate("/login")}
              >
                {t("auth.signIn")}
              </Button>
            </Box>
          </Box>

          {/* Features */}
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item size={{ xs: 12, sm: 6, md: 3 }} md={3} key={index}>
                <Card sx={{ height: "100%" }}>
                  <CardContent sx={{ textAlign: "center" }}>
                    <Avatar
                      sx={{
                        bgcolor: "primary.main",
                        width: 64,
                        height: 64,
                        mx: "auto",
                        mb: 2,
                      }}
                    >
                      {feature.icon}
                    </Avatar>
                    <Typography variant="h6" gutterBottom>
                      {feature.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          bgcolor: "primary.main",
          color: "primary.contrastText",
          py: 8,
          textAlign: "center",
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h4" gutterBottom>
            {t("landing.readyToStart")}
          </Typography>
          <Typography variant="h6" paragraph>
            {t("landing.readyToStartDesc")}
          </Typography>
          <Button
            variant="contained"
            size="large"
            sx={{ bgcolor: "secondary.main", mt: 2 }}
            onClick={() => navigate("/register")}
          >
            {t("landing.createFreeAccount")}
          </Button>
        </Container>
      </Box>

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

export default LandingPage;
