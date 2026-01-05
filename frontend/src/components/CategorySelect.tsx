import useCategories from '../hooks/useCategories';
import { Select, MenuItem, FormHelperText, CircularProgress } from '@mui/material';

interface CategorySelectProps {
  value: string;
  onChange: (value: string) => void;
}

// T063: Updated to fetch categories from API
function CategorySelect({ value, onChange }: CategorySelectProps) {
  const { categories, loading, error } = useCategories();

  if (loading) {
    return (
      <Select
        value=""
        disabled
        fullWidth
        displayEmpty
        startAdornment={<CircularProgress size={20} sx={{ mr: 1 }} />}
      >
        <MenuItem value="">Loading categories...</MenuItem>
      </Select>
    );
  }

  if (error) {
    return (
      <>
        <Select value="" disabled fullWidth displayEmpty>
          <MenuItem value="">Error loading categories</MenuItem>
        </Select>
        <FormHelperText error>{error}</FormHelperText>
      </>
    );
  }

  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      fullWidth
      displayEmpty
      required
    >
      <MenuItem value="" disabled>
        Select Category
      </MenuItem>
      {categories.map((category) => (
        <MenuItem key={category.id} value={category.id}>
          {category.name}
          {category.isPredefined ? '' : ' (Custom)'}
        </MenuItem>
      ))}
    </Select>
  );
}

export default CategorySelect;
