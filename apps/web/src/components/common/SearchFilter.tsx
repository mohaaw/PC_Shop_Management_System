import { useState, useCallback } from 'react';
import {
  TextField,
  InputAdornment,
  IconButton,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import { Search, Clear, FilterList } from '@mui/icons-material';

interface SearchFilterProps {
  onSearch?: (query: string) => void;
  onFilterChange?: (filters: Record<string, any>) => void;
  filters?: Array<{
    id: string;
    label: string;
    type: 'select' | 'text' | 'date';
    options?: Array<{ value: string; label: string }>;
    defaultValue?: any;
  }>;
  placeholder?: string;
  debounceMs?: number;
  // Controlled component props
  value?: string;
  onChange?: (value: string) => void;
}

export default function SearchFilter({
  onSearch,
  onFilterChange,
  filters = [],
  placeholder = 'Search...',
  debounceMs = 300,
  value: controlledValue,
  onChange,
}: SearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});

  // Use controlled value if provided, otherwise use internal state
  const searchValue = controlledValue !== undefined ? controlledValue : searchQuery;

  // Debounced search
  const debouncedSearch = useCallback(
    (query: string) => {
      const timeoutId = setTimeout(() => {
        onSearch?.(query);
      }, debounceMs);

      return () => clearTimeout(timeoutId);
    },
    [onSearch, debounceMs]
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    if (onChange) {
      onChange(query);
    } else {
      setSearchQuery(query);
    }
    debouncedSearch(query);
  };

  const handleClearSearch = () => {
    if (onChange) {
      onChange('');
    } else {
      setSearchQuery('');
    }
    onSearch?.('');
  };

  const handleFilterChange = (filterId: string, value: any) => {
    const newFilterValues = { ...filterValues, [filterId]: value };
    setFilterValues(newFilterValues);
    onFilterChange?.(newFilterValues);
  };

  const handleClearFilters = () => {
    setFilterValues({});
    onFilterChange?.({});
  };

  return (
    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
      {/* Search Input */}
      <TextField
        size="small"
        placeholder={placeholder}
        value={searchValue}
        onChange={handleSearchChange}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
          endAdornment: searchQuery && (
            <InputAdornment position="end">
              <IconButton size="small" onClick={handleClearSearch}>
                <Clear />
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ minWidth: 240, flex: 1 }}
      />

      {/* Dynamic Filters */}
      {filters.map((filter) => (
        <FormControl key={filter.id} size="small" sx={{ minWidth: 150 }}>
          <InputLabel>{filter.label}</InputLabel>
          <Select
            value={filterValues[filter.id] || filter.defaultValue || ''}
            label={filter.label}
            onChange={(e: SelectChangeEvent) =>
              handleFilterChange(filter.id, e.target.value)
            }
          >
            {filter.options?.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ))}

      {/* Clear Filters Button */}
      {Object.keys(filterValues).length > 0 && (
        <IconButton size="small" onClick={handleClearFilters} color="primary">
          <FilterList />
        </IconButton>
      )}
    </Box>
  );
}
