import { Box, Typography, Button, Container } from '@mui/material';
import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography variant="h3" component="h1" gutterBottom>
          Shop POS System
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Welcome to your point of sale system
        </Typography>
        <Box sx={{ mt: 4 }}>
          <Button variant="contained" color="primary" component={Link} to="/about">
            Learn More
          </Button>
        </Box>
      </Box>
    </Container>
  );
}

export default HomePage;
