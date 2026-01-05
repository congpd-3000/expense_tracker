import { useState } from 'react';
import {
  Box,
  TextField,
  Select,
  MenuItem,
  Button,
  FormControl,
  InputLabel,
  Grid,
  Paper,
  Typography,
  Collapse,
  IconButton,
} from '@mui/material';
import {
  FilterList as FilterIcon,
  Clear as ClearIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from '@mui/icons-material';
import CategorySelect from './CategorySelect';
import { TransactionType } from '../types/Transaction';

export interface TransactionFilters {
  categoryId?: string;
  type?: TransactionType;
  dateFrom?: string;
  dateTo?: string;
  description?: string;
}

interface FilterPanelProps {
  onFilterChange: (filters: TransactionFilters) => void;
  initialFilters?: TransactionFilters;
}

function FilterPanel({ onFilterChange, initialFilters = {} }: FilterPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>(initialFilters);

  const handleFilterChange = (key: keyof TransactionFilters, value: string) => {
    const newFilters = { ...filters, [key]: value || undefined };
    setFilters(newFilters);
  };

  const handleApplyFilters = () => {
    onFilterChange(filters);
  };

  const handleClearFilters = () => {
    const emptyFilters: TransactionFilters = {};
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  const hasActiveFilters = Object.values(filters).some((value) => value);

  return (
    <Paper elevation={2} sx={{ mb: 3, overflow: 'hidden' }}>
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          bgcolor: 'primary.main',
          color: 'white',
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterIcon />
          <Typography variant="h6">
            Filters {hasActiveFilters && `(${Object.keys(filters).filter(k => filters[k as keyof TransactionFilters]).length} active)`}
          </Typography>
        </Box>
        <IconButton size="small" sx={{ color: 'white' }}>
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        <Box sx={{ p: 3 }}>
          <Grid container spacing={2}>
            {/* Category Filter */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel shrink sx={{ bgcolor: 'white', px: 0.5 }}>
                  Category
                </InputLabel>
                <CategorySelect
                  value={filters.categoryId || ''}
                  onChange={(value) => handleFilterChange('categoryId', value)}
                />
              </FormControl>
            </Grid>

            {/* Type Filter */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel shrink sx={{ bgcolor: 'white', px: 0.5 }}>
                  Type
                </InputLabel>
                <Select
                  value={filters.type || ''}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  displayEmpty
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value={TransactionType.INCOME}>Income</MenuItem>
                  <MenuItem value={TransactionType.EXPENSE}>Expense</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Date From */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Date From"
                type="date"
                value={filters.dateFrom || ''}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Date To */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Date To"
                type="date"
                value={filters.dateTo || ''}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Description Search */}
            <Grid item xs={12} md={6}>
              <TextField
                label="Search Description"
                type="text"
                value={filters.description || ''}
                onChange={(e) => handleFilterChange('description', e.target.value)}
                placeholder="Search by description..."
                fullWidth
              />
            </Grid>

            {/* Action Buttons */}
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 2, height: '100%', alignItems: 'center' }}>
                <Button
                  variant="contained"
                  onClick={handleApplyFilters}
                  startIcon={<FilterIcon />}
                  fullWidth
                >
                  Apply Filters
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleClearFilters}
                  startIcon={<ClearIcon />}
                  fullWidth
                  disabled={!hasActiveFilters}
                >
                  Clear
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Collapse>
    </Paper>
  );
}

export default FilterPanel;
