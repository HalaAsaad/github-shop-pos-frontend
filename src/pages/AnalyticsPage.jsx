import { Box, Container } from "@mui/material";
import Navbar from "../components/Navbar";
import SalesAnalytics from "../components/SalesAnalytics";

function AnalyticsPage() {
  return (
    <Box sx={{ flexGrow: 1, bgcolor: "background.default", minHeight: "100vh" }}>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <SalesAnalytics />
      </Container>
    </Box>
  );
}

export default AnalyticsPage;
