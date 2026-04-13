import { useState } from 'react';
import { TextField, Box, InputAdornment, IconButton } from '@mui/material';
import { CalendarToday, Clear } from '@mui/icons-material';

interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

interface DateRangeInput {
  startDate: Date | string | null;
  endDate: Date | string | null;
  start?: string;
  end?: string;
}

interface DateRangePickerProps {
  value?: DateRangeInput;
  onChange?: (range: DateRange) => void;
  label?: string;
  size?: 'small' | 'medium';
  clearable?: boolean;
}

export default function DateRangePicker({
  value,
  onChange,
  label = 'Date Range',
  size = 'small',
  clearable = true,
}: DateRangePickerProps) {
  const [startDate, setStartDate] = useState<string>(
    value?.startDate ? (typeof value.startDate === 'string' ? value.startDate : formatDate(value.startDate)) : value?.start || ''
  );
  const [endDate, setEndDate] = useState<string>(
    value?.endDate ? (typeof value.endDate === 'string' ? value.endDate : formatDate(value.endDate)) : value?.end || ''
  );

  function formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  function parseDate(dateStr: string): Date | null {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? null : date;
  }

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStartDate = parseDate(e.target.value);
    setStartDate(e.target.value);

    onChange?.({
      startDate: newStartDate,
      endDate: value?.endDate ? (typeof value.endDate === 'string' ? parseDate(value.endDate) : value.endDate) : null,
    });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEndDate = parseDate(e.target.value);
    setEndDate(e.target.value);

    onChange?.({
      startDate: value?.startDate ? (typeof value.startDate === 'string' ? parseDate(value.startDate) : value.startDate) : null,
      endDate: newEndDate,
    });
  };

  const handleClear = () => {
    setStartDate('');
    setEndDate('');
    onChange?.({ startDate: null, endDate: null });
  };

  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
      <TextField
        size={size}
        type="date"
        label="Start Date"
        value={startDate}
        onChange={handleStartDateChange}
        InputLabelProps={{ shrink: true }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <CalendarToday fontSize={size} />
            </InputAdornment>
          ),
        }}
        sx={{ minWidth: 140 }}
      />

      <span>to</span>

      <TextField
        size={size}
        type="date"
        label="End Date"
        value={endDate}
        onChange={handleEndDateChange}
        InputLabelProps={{ shrink: true }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <CalendarToday fontSize={size} />
            </InputAdornment>
          ),
        }}
        sx={{ minWidth: 140 }}
      />

      {clearable && (startDate || endDate) && (
        <IconButton onClick={handleClear} size={size} color="primary">
          <Clear />
        </IconButton>
      )}
    </Box>
  );
}
