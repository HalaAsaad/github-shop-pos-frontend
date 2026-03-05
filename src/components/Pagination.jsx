import { Box, IconButton, Typography } from "@mui/material";
import {
  FirstPage as FirstPageIcon,
  LastPage as LastPageIcon,
  NavigateBefore as NavigateBeforeIcon,
  NavigateNext as NavigateNextIcon,
} from "@mui/icons-material";
import { useTranslation } from "react-i18next";

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  rowsPerPage = 10,
  totalRows = 0,
}) {
  const { t } = useTranslation();

  const startRow = (currentPage - 1) * rowsPerPage + 1;
  const endRow = Math.min(currentPage * rowsPerPage, totalRows);

  const handleFirstPage = () => onPageChange(1);
  const handleLastPage = () => onPageChange(totalPages);
  const handlePreviousPage = () => onPageChange(currentPage - 1);
  const handleNextPage = () => onPageChange(currentPage + 1);

  if (totalPages <= 1) return null;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        py: 2,
        px: 2,
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {totalRows > 0
          ? t("common.showing", {
              start: startRow,
              end: endRow,
              total: totalRows,
            })
          : t("common.noResults")}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <IconButton
          size="small"
          onClick={handleFirstPage}
          disabled={currentPage === 1}
        >
          <FirstPageIcon />
        </IconButton>
        <IconButton
          size="small"
          onClick={handlePreviousPage}
          disabled={currentPage === 1}
        >
          <NavigateBeforeIcon />
        </IconButton>
        <Typography variant="body2">
          {t("common.page", { current: currentPage, total: totalPages })}
        </Typography>
        <IconButton
          size="small"
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
        >
          <NavigateNextIcon />
        </IconButton>
        <IconButton
          size="small"
          onClick={handleLastPage}
          disabled={currentPage === totalPages}
        >
          <LastPageIcon />
        </IconButton>
      </Box>
    </Box>
  );
}

export default Pagination;
