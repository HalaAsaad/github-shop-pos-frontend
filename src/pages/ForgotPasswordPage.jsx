import { useTranslation } from 'react-i18next';
import { Container, Box, Typography, Paper } from '@mui/material';

function ForgotPasswordPage() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%', textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            {t('auth.forgotPassword')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('pos.comingSoon')}
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
}

export default ForgotPasswordPage;
