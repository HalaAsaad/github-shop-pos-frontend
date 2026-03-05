import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Box,
  Container,
  Typography,
  Button,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import LanguageSwitcher from "./LanguageSwitcher";

function PublicHeader() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleNavigate = (path) => {
    navigate(path);
  };

  return (
    <Box
      sx={{
        bgcolor: "#FF6B00",
        color: "primary.contrastText",
        py: 2,
        px: 3,
        boxShadow: 2,
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Logo and App Name */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              cursor: "pointer",
            }}
            onClick={() => handleNavigate("/")}
          >
            <Box
              component="img"
              src="/Logo.png"
              alt="Shop POS Logo"
              sx={{
                height: { xs: 40, sm: 50 },
                width: "auto",
                borderRadius: "5px",
                objectFit: "contain",
              }}
            />
            {!isMobile && (
              <Typography
                variant="h6"
                sx={{
                  fontWeight: "bold",
                  display: { xs: "none", sm: "block" },
                }}
              >
                {t("common.appName")}
              </Typography>
            )}
          </Box>

          {/* Navigation */}
          <Box
            sx={{
              display: "flex",
              gap: 1,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <LanguageSwitcher />

            {!isMobile && (
              <>
                <Button
                  color="inherit"
                  onClick={() => handleNavigate("/about")}
                  sx={{
                    display: { xs: "none", md: "block" },
                  }}
                >
                  {t("nav.about")}
                </Button>
                <Button
                  color="inherit"
                  onClick={() => handleNavigate("/contact")}
                  sx={{
                    display: { xs: "none", md: "block" },
                  }}
                >
                  {t("nav.contact")}
                </Button>
              </>
            )}

            <Button
              variant="contained"
              color="secondary"
              onClick={() => handleNavigate("/register")}
              sx={{
                display: { xs: "none", sm: "block" },
              }}
            >
              {t("auth.createAccount")}
            </Button>
            <Button
              variant="outlined"
              sx={{
                color: "inherit",
                borderColor: "inherit",
                "&:hover": {
                  borderColor: "inherit",
                  bgcolor: "rgba(255, 255, 255, 0.1)",
                },
              }}
              onClick={() => handleNavigate("/login")}
            >
              {isMobile ? t("auth.signIn").substring(0, 5) : t("auth.signIn")}
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default PublicHeader;
