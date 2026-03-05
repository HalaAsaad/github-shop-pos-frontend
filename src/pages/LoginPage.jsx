import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Container,
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Link,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    emailOrPhone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(formData.emailOrPhone, formData.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || t("auth.loginFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Box
            sx={{
              cursor: "pointer",
              mb: 2,
            }}
            onClick={() => navigate("/")}
          >
            <Box
              component="img"
              src="/Logo.png"
              alt="Shop POS Logo"
              sx={{
                height: 120,
                borderRadius: "5px",
                width: "auto",
                objectFit: "contain",
              }}
            />
          </Box>
          <Typography variant="h4" component="h1" gutterBottom color="primary">
            {t("common.appName")}
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph>
            {t("auth.signIn")}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ width: "100%", mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ width: "100%", mt: 2 }}
          >
            <TextField
              margin="normal"
              required
              fullWidth
              id="emailOrPhone"
              label={t("auth.emailOrPhone")}
              name="emailOrPhone"
              autoComplete="username"
              autoFocus
              value={formData.emailOrPhone}
              onChange={handleChange}
              helperText={t("auth.emailOrPhoneHelper")}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label={t("auth.password")}
              type="password"
              id="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : t("auth.signIn")}
            </Button>
            <Box sx={{ textAlign: "center", width: "100%" }}>
              <Link
                component={RouterLink}
                to="/forgot-password"
                variant="body2"
              >
                {t("auth.forgotPassword")}
              </Link>
            </Box>
            <Box sx={{ mt: 3, textAlign: "center", width: "100%" }}>
              <Typography variant="body2">
                {t("register.alreadyHaveAccount")}{" "}
                <Link component={RouterLink} to="/register" underline="hover">
                  {t("auth.createAccount")}
                </Link>
              </Typography>
            </Box>

            {/* Test Credentials */}
            <Paper
              variant="outlined"
              sx={{
                mt: 3,
                p: 2,
                width: "100%",
                bgcolor: "info.light",
                borderColor: "info.main",
              }}
            >
              <Typography
                variant="subtitle2"
                gutterBottom
                color="info.dark"
                sx={{ fontWeight: "bold" }}
              >
                🔑 Test Credentials (Password: password123)
              </Typography>
              <Typography variant="body2" color="info.dark">
                <strong>Admin:</strong> admin@shoppos.com
              </Typography>
              <Typography variant="body2" color="info.dark">
                <strong>Owner:</strong> owner@shoppos.com / +1234567890
              </Typography>
              <Typography variant="body2" color="info.dark">
                <strong>Employee:</strong> employee@shoppos.com / +9876543210
              </Typography>
              <Typography variant="body2" color="info.dark" sx={{ mt: 1, fontStyle: "italic" }}>
                💡 Login with email OR phone number
              </Typography>
            </Paper>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}

export default LoginPage;
