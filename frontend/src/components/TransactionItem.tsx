import { useState } from 'react';
import { Transaction, TransactionType } from '../types/Transaction';
import { formatAmount } from '../utils/decimal';
import { formatDateDisplay } from '../utils/dateHelpers';
import { transactionService } from '../services/transactionService';
import useCategories from '../hooks/useCategories';
import {
  ListItem,
  ListItemText,
  Typography,
  Box,
  Chip,
  IconButton,
  Button,
  Select,
  MenuItem,
  FormControl,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Edit as EditIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';

interface TransactionItemProps {
  transaction: Transaction;
  onUpdate?: () => void;
}

// T068 & T069: Transaction item with category edit and display
function TransactionItem({ transaction, onUpdate }: TransactionItemProps) {
  const isIncome = transaction.type === TransactionType.INCOME;
  const sign = isIncome ? '+' : '-';
  
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(transaction.category.id);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  
  const { categories, loading: categoriesLoading } = useCategories();

  const handleUpdateCategory = async () => {
    if (selectedCategoryId === transaction.category.id) {
      setIsEditingCategory(false);
      return;
    }

    try {
      setIsUpdating(true);
      setUpdateError(null);
      await transactionService.updateCategory(transaction.id, { categoryId: selectedCategoryId });
      setIsEditingCategory(false);
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      setUpdateError(err instanceof Error ? err.message : 'Failed to update category');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setSelectedCategoryId(transaction.category.id);
    setIsEditingCategory(false);
    setUpdateError(null);
  };

  return (
    <ListItem
      sx={{
        py: 2,
        px: 3,
        '&:hover': {
          bgcolor: 'action.hover',
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
        {isIncome ? (
          <TrendingUpIcon color="success" />
        ) : (
          <TrendingDownIcon color="error" />
        )}
      </Box>
      
      <ListItemText
        primary={
          <Typography variant="body1" fontWeight="medium">
            {transaction.description}
          </Typography>
        }
        secondary={
          <Box sx={{ mt: 0.5 }}>
            {!isEditingCategory ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  label={transaction.category.name}
                  size="small"
                  variant={transaction.category.isPredefined ? 'filled' : 'outlined'}
                  sx={{ fontSize: '0.75rem' }}
                />
                <IconButton
                  size="small"
                  onClick={() => setIsEditingCategory(true)}
                  sx={{ ml: 0.5 }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <Select
                    value={selectedCategoryId}
                    onChange={(e) => setSelectedCategoryId(e.target.value)}
                    disabled={isUpdating || categoriesLoading}
                  >
                    {categories.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        {cat.name} {cat.isPredefined ? '' : '(Custom)'}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button 
                  onClick={handleUpdateCategory} 
                  disabled={isUpdating}
                  size="small"
                  variant="contained"
                >
                  {isUpdating ? <CircularProgress size={16} /> : 'Save'}
                </Button>
                <Button 
                  onClick={handleCancelEdit} 
                  disabled={isUpdating}
                  size="small"
                  variant="outlined"
                >
                  Cancel
                </Button>
              </Box>
            )}
            {updateError && (
              <Alert severity="error" sx={{ mt: 1 }}>
                {updateError}
              </Alert>
            )}
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
              {formatDateDisplay(transaction.date)}
            </Typography>
          </Box>
        }
      />
      
      <Typography
        variant="h6"
        fontWeight="bold"
        color={isIncome ? 'success.main' : 'error.main'}
        sx={{ ml: 2, minWidth: 100, textAlign: 'right' }}
      >
        {sign}${formatAmount(transaction.amount)}
      </Typography>
    </ListItem>
  );
}

export default TransactionItem;
