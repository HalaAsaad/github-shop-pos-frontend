import { useTranslation } from 'react-i18next';
import { MenuItem, Select, FormControl } from '@mui/material';

function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const handleChange = (event) => {
    const newLang = event.target.value;
    i18n.changeLanguage(newLang);
    document.dir = newLang === 'ar' ? 'rtl' : 'ltr';
  };

  return (
    <FormControl size="small" sx={{ minWidth: 80 }}>
      <Select
        value={i18n.language}
        onChange={handleChange}
        variant="outlined"
        sx={{
          bgcolor: 'rgba(255, 255, 255, 0.2)',
          color: 'inherit',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.5)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.8)',
          },
          '.MuiSelect-icon': {
            color: 'inherit',
          },
        }}
      >
        <MenuItem value="ar">العربية</MenuItem>
        <MenuItem value="en">English</MenuItem>
      </Select>
    </FormControl>
  );
}

export default LanguageSwitcher;
