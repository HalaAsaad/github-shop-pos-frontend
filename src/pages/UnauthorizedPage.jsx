import { Container, Box, Typography, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Error as ErrorIcon } from '@mui/icons-material';

function UnauthorizedPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <ErrorIcon color="error" sx={{ fontSize: 80, mb: 2 }} />
        <Typography variant="h3" color="error" gutterBottom>
          {t('errors.unauthorized')}
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          {t('errors.unauthorizedMessage')}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => navigate('/dashboard')}
          sx={{ mt: 3 }}
        >
          {t('errors.goToDashboard')}
        </Button>
      </Box>
    </Container>
  );
}

export default UnauthorizedPage;
