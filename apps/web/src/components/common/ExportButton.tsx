import { useState } from 'react';
import { Button, Menu, MenuItem, IconButton, Tooltip, CircularProgress } from '@mui/material';
import { Download, FileDownload, TableChart, Article } from '@mui/icons-material';

interface ExportButtonProps {
  data?: any[];
  filename?: string;
  variant?: 'button' | 'icon';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  onExport?: (format: 'csv' | 'pdf' | 'excel') => Promise<void>;
}

export default function ExportButton({
  data,
  filename = 'export',
  variant = 'button',
  size = 'medium',
  disabled = false,
  onExport,
}: ExportButtonProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [exporting, setExporting] = useState(false);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const exportToCSV = () => {
    if (!data || data.length === 0) return;

    setExporting(true);
    try {
      // Get headers from first object
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map((row) =>
          headers.map((header) => {
            const value = row[header];
            // Escape quotes and wrap in quotes if contains comma
            const escaped = String(value ?? '').replace(/"/g, '""');
            return escaped.includes(',') ? `"${escaped}"` : escaped;
          }).join(',')
        ),
      ].join('\n');

      // Download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('Export to CSV failed:', error);
    } finally {
      setExporting(false);
      handleClose();
    }
  };

  const exportToExcel = () => {
    // For now, same as CSV (could use xlsx library for real Excel files)
    exportToCSV();
  };

  const exportToPDF = () => {
    // Placeholder - would need a PDF library like jsPDF or react-pdf
    alert('PDF export would require a PDF library. CSV export is available.');
    handleClose();
  };

  const handleExport = async (format: 'csv' | 'pdf' | 'excel') => {
    if (onExport) {
      setExporting(true);
      try {
        await onExport(format);
      } catch (error) {
        console.error(`Export to ${format} failed:`, error);
      } finally {
        setExporting(false);
      }
    } else {
      // Default export handlers
      if (format === 'csv') exportToCSV();
      if (format === 'excel') exportToExcel();
      if (format === 'pdf') exportToPDF();
    }
    handleClose();
  };

  const buttonContent = (
    <>
      {exporting ? (
        <CircularProgress size={size === 'large' ? 24 : 20} sx={{ mr: variant === 'button' ? 1 : 0 }} />
      ) : (
        <Download fontSize={size} sx={{ mr: variant === 'button' ? 1 : 0 }} />
      )}
      {variant === 'button' && 'Export'}
    </>
  );

  return (
    <>
      {variant === 'button' ? (
        <Button
          variant="outlined"
          startIcon={exporting ? <CircularProgress size={20} /> : <Download />}
          onClick={handleOpen}
          disabled={disabled || exporting}
          size={size}
        >
          Export
        </Button>
      ) : (
        <Tooltip title="Export">
          <IconButton onClick={handleOpen} disabled={disabled || exporting} size={size}>
            {exporting ? <CircularProgress size={24} /> : <FileDownload />}
          </IconButton>
        </Tooltip>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        <MenuItem onClick={() => handleExport('csv')}>
          <TableChart sx={{ mr: 1 }} />
          CSV
        </MenuItem>
        <MenuItem onClick={() => handleExport('excel')}>
          <FileDownload sx={{ mr: 1 }} />
          Excel
        </MenuItem>
        <MenuItem onClick={() => handleExport('pdf')}>
          <Article sx={{ mr: 1 }} />
          PDF
        </MenuItem>
      </Menu>
    </>
  );
}
