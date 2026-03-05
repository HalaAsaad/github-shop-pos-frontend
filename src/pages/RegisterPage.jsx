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
  Grid,
  MenuItem,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import LanguageSwitcher from "../components/LanguageSwitcher";

const ROLES = [{ value: "OWNER", label: "roles.ownerRole" }];

function RegisterPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    shopName: "",
    shopAddress: "",
    shopPhone: "",
    role: "OWNER",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
    
    // Clear error when user starts typing in either field
    if (e.target.name === "email" || e.target.name === "phoneNumber") {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation - at least one of email or phoneNumber is required
    if (!formData.email && !formData.phoneNumber) {
      setError(t("validation.emailOrPhoneRequired"));
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError(t("validation.passwordMatch"));
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError(t("validation.minLength", { length: 6 }));
      setLoading(false);
      return;
    }

    try {
      await register({
        name: formData.name,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
        role: formData.role,
        shop: {
          name: formData.shopName,
          address: formData.shopAddress,
          phone: formData.shopPhone,
        },
      });
      setSuccess(true);
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || t("auth.registerFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: "100vh",
          py: 4,
        }}
      >
        <Box sx={{ position: "absolute", top: 16, right: 16 }}>
          <LanguageSwitcher />
        </Box>
        <Paper elevation={3} sx={{ p: 3, mt: 4 }}>
          <Box
            sx={{
              textAlign: "center",
              mb: 4,
              cursor: "pointer",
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
                mb: 2,
              }}
            />
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              color="primary"
            >
              {t("common.appName")}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              {t("auth.createAccount")}
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {t("auth.registerSuccess")}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              {t("register.personalInfo")}
            </Typography>
            <Grid container spacing={2}>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  fullWidth
                  label={t("register.name")}
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={i18n.language === "ar" ? "الاسم الكامل" : "Full Name"}
                />
              </Grid>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={`${t("auth.email")} (${t("common.optional")})`}
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={i18n.language === "ar" ? "example@email.com" : "example@email.com"}
                  helperText={(!formData.email && !formData.phoneNumber) ? t("validation.emailOrPhoneRequired") : t("common.optional")}
                  error={!formData.email && !formData.phoneNumber && formData.password}
                />
              </Grid>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={`${t("auth.phoneNumber")} (${t("common.optional")})`}
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder={i18n.language === "ar" ? "+٩٦٦٥٠٠٠٠٠٠٠٠" : "+966500000000"}
                  helperText={(!formData.email && !formData.phoneNumber) ? t("validation.emailOrPhoneRequired") : t("common.optional")}
                  error={!formData.email && !formData.phoneNumber && formData.password}
                />
              </Grid>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  fullWidth
                  label={t("auth.password")}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={i18n.language === "ar" ? "٦ أحرف على الأقل" : "At least 6 characters"}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  fullWidth
                  label={t("register.confirmPassword")}
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={i18n.language === "ar" ? "أعد كتابة كلمة المرور" : "Re-enter password"}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          edge="end"
                          size="small"
                        >
                          {showConfirmPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>

            <Typography variant="h6" gutterBottom sx={{ mt: 4, mb: 2 }}>
              {t("register.shopInfo")}
            </Typography>
            <Grid container spacing={2}>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  fullWidth
                  label={t("register.shopName")}
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleChange}
                  placeholder={i18n.language === "ar" ? "اسم المتجر" : "Shop Name"}
                />
              </Grid>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  fullWidth
                  label={t("register.shopAddress")}
                  name="shopAddress"
                  multiline
                  rows={2}
                  value={formData.shopAddress}
                  onChange={handleChange}
                  placeholder={i18n.language === "ar" ? "المدينة، الحي، الشارع" : "City, District, Street"}
                />
              </Grid>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  fullWidth
                  label={t("register.shopPhone")}
                  name="shopPhone"
                  value={formData.shopPhone}
                  onChange={handleChange}
                  placeholder={i18n.language === "ar" ? "+٩٦٦٥٠٠٠٠٠٠٠٠" : "+966500000000"}
                />
              </Grid>
              <Grid item size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  select
                  label={t("register.role")}
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  disabled
                >
                  {ROLES.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {t(option.label)}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 4 }}
              disabled={loading || success}
            >
              {loading ? (
                <CircularProgress size={24} />
              ) : (
                t("auth.createAccount")
              )}
            </Button>

            <Box sx={{ textAlign: "center", mt: 2 }}>
              <Typography variant="body2">
                {t("register.alreadyHaveAccount")}{" "}
                <Link component={RouterLink} to="/login" underline="hover">
                  {t("auth.signIn")}
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}

export default RegisterPage;
