import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Container,
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  Grid,
  Link,
  Avatar,
  Card,
  CardContent,
} from "@mui/material";
import {
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
} from "@mui/icons-material";
import PublicHeader from "../components/PublicHeader";
import LanguageSwitcher from "../components/LanguageSwitcher";

function ContactPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the form data to your backend
    setSuccess(true);
    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
    setTimeout(() => setSuccess(false), 5000);
  };

  return (
    <Box sx={{ minHeight: "100vh" }}>
      {/* Header */}
      <PublicHeader />

      {/* Main Content */}
      <Container maxWidth="lg">
        <Box sx={{ py: 8 }}>
          <Paper elevation={3} sx={{ p: 4 }}>
            <Box sx={{ textAlign: "center", mb: 4 }}>
              <Typography
                variant="h3"
                component="h1"
                gutterBottom
                color="primary"
              >
                {t("contact.title")}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                {t("contact.subtitle")}
              </Typography>
            </Box>

            <Grid container spacing={4}>
              <Grid item size={{ sm: 12, md: 6 }}>
                <Typography variant="h5" gutterBottom>
                  {t("contact.sendUsMessage")}
                </Typography>

                {success && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {t("contact.messageSent")}
                  </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                  <TextField
                    fullWidth
                    required
                    label={t("contact.name")}
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    required
                    label={t("contact.email")}
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    required
                    label={t("contact.subject")}
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    required
                    label={t("contact.message")}
                    name="message"
                    multiline
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    sx={{ mb: 2 }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                  >
                    {t("contact.sendMessage")}
                  </Button>
                </Box>
              </Grid>

              <Grid item size={{ xs: 12, sm: 12, md: 6 }}>
                <Typography variant="h5" gutterBottom>
                  {t("contact.contactInfo")}
                </Typography>

                <Box sx={{ mb: 3 }}>
                  <Card sx={{ mb: 2 }}>
                    <CardContent>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Avatar sx={{ bgcolor: "primary.main" }}>
                          <EmailIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">
                            {t("contact.email")}
                          </Typography>
                          <Link
                            href="mailto:info@shoppos.com"
                            underline="hover"
                          >
                            info@shoppos.com
                          </Link>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>

                  <Card sx={{ mb: 2 }}>
                    <CardContent>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Avatar sx={{ bgcolor: "primary.main" }}>
                          <PhoneIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">
                            {t("contact.phone")}
                          </Typography>
                          <Link href="tel:+1234567890" underline="hover">
                            +1 (234) 567-890
                          </Link>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Avatar sx={{ bgcolor: "primary.main" }}>
                          <LocationIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">
                            {t("contact.address")}
                          </Typography>
                          <Typography variant="body2">
                            123 Business Street
                            <br />
                            Tech City, TC 12345
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 3,
                    bgcolor: "background.default",
                    mt: 3,
                  }}
                >
                  <Typography variant="h6" gutterBottom>
                    {t("contact.businessHours")}
                  </Typography>
                  <Typography variant="body2">
                    {t("contact.weekdays")}: 9:00 AM - 6:00 PM
                    <br />
                    {t("contact.weekend")}: 10:00 AM - 4:00 PM
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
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

export default ContactPage;
