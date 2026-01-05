import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { TransactionType } from '../types/Transaction';
import { transactionService } from '../services/transactionService';
import { isValidAmount } from '../utils/decimal';
import { formatDateISO } from '../utils/dateHelpers';
import CategorySelect from '../components/CategorySelect';
import {
  Container,
  Paper,
  Typography,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Box,
  Alert,
  FormControl,
  FormLabel,
  Stack,
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';

function TransactionForm() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(formatDateISO(new Date()));
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateForm = (): boolean => {
    if (!amount || !description || !date || !categoryId) {
      setError('All fields are required');
      return false;
    }

    if (!isValidAmount(amount)) {
      setError('Amount must be a positive number with up to 2 decimal places');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await transactionService.createTransaction({
        amount,
        description,
        date,
        type,
        categoryId,
      });

      // Navigate back to transaction list
      navigate('/transactions');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 2 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Add Transaction
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
          Record a new income or expense transaction
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              label="Amount"
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              fullWidth
              helperText="Enter amount with up to 2 decimal places"
            />

            <TextField
              label="Description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description"
              required
              fullWidth
              multiline
              rows={2}
            />

            <TextField
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
            />

            <FormControl component="fieldset">
              <FormLabel component="legend">Type</FormLabel>
              <RadioGroup
                row
                value={type}
                onChange={(e) => setType(e.target.value as TransactionType)}
              >
                <FormControlLabel
                  value={TransactionType.INCOME}
                  control={<Radio />}
                  label="Income"
                />
                <FormControlLabel
                  value={TransactionType.EXPENSE}
                  control={<Radio />}
                  label="Expense"
                />
              </RadioGroup>
            </FormControl>

            <FormControl fullWidth>
              <FormLabel sx={{ mb: 1 }}>Category</FormLabel>
              <CategorySelect value={categoryId} onChange={setCategoryId} />
            </FormControl>

            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
                startIcon={<SaveIcon />}
                fullWidth
              >
                {loading ? 'Creating...' : 'Create Transaction'}
              </Button>
              <Button
                type="button"
                variant="outlined"
                onClick={() => navigate('/transactions')}
                startIcon={<CancelIcon />}
                fullWidth
              >
                Cancel
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>
    </Container>
  );
}

export default TransactionForm;
