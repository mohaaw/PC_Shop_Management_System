import { ReactNode } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Checkbox,
  Box,
  Typography,
} from '@mui/material';

interface Column<T> {
  id: string;
  label: string;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
  format?: (value: any) => string;
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  loading?: boolean;
  onRowClick?: (row: T) => void;
  selectable?: boolean;
  selectedRows?: T[];
  onSelectionChange?: (selectedRows: T[]) => void;
  getKey?: (row: T) => string;
  emptyMessage?: string;
  // Pagination props
  page?: number;
  total?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
}

export default function DataTable<T extends Record<string, any>>({
  rows,
  columns,
  loading = false,
  onRowClick,
  selectable = false,
  selectedRows = [],
  onSelectionChange,
  getKey = (row) => row.id,
  emptyMessage = 'No data available',
  page = 0,
  total = 0,
  limit = 20,
  onPageChange,
}: DataTableProps<T>) {
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked && onSelectionChange) {
      onSelectionChange(rows);
    } else if (onSelectionChange) {
      onSelectionChange([]);
    }
  };

  const handleSelectRow = (row: T) => {
    if (!onSelectionChange) return;

    const isSelected = selectedRows.some((r) => getKey(r) === getKey(row));
    if (isSelected) {
      onSelectionChange(selectedRows.filter((r) => getKey(r) !== getKey(row)));
    } else {
      onSelectionChange([...selectedRows, row]);
    }
  };

  const allSelected = rows.length > 0 && selectedRows.length === rows.length;

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: 440 }}>
        <Table stickyHeader aria-label="data table">
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    checked={allSelected}
                    onChange={handleSelectAll}
                    indeterminate={selectedRows.length > 0 && selectedRows.length < rows.length}
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align || 'left'}
                  style={{ minWidth: column.minWidth }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + (selectable ? 1 : 0)} align="center">
                  <Typography color="text.secondary" sx={{ py: 4 }}>
                    {emptyMessage}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => {
                const isSelected = selectedRows.some((r) => getKey(r) === getKey(row));
                return (
                  <TableRow
                    hover
                    role="checkbox"
                    tabIndex={-1}
                    key={getKey(row)}
                    selected={isSelected}
                    onClick={() => onRowClick?.(row)}
                    sx={{
                      cursor: onRowClick ? 'pointer' : 'default',
                      '&:hover': {
                        backgroundColor: onRowClick ? 'action.hover' : undefined,
                      },
                    }}
                  >
                    {selectable && (
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="primary"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleSelectRow(row);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </TableCell>
                    )}
                    {columns.map((column) => {
                      const value = row[column.id];
                      const content = column.render
                        ? column.render(row)
                        : column.format
                        ? column.format(value)
                        : value;

                      return (
                        <TableCell key={column.id} align={column.align || 'left'}>
                          {content}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {onPageChange && total > limit && (
        <TablePagination
          component="div"
          count={total}
          page={page - 1}
          onPageChange={(_, newPage) => onPageChange(newPage + 1)}
          rowsPerPage={limit}
          rowsPerPageOptions={[limit]}
          showFirstButton
          showLastButton
        />
      )}
    </Paper>
  );
}
