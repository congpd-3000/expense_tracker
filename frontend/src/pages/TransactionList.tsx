import { useState } from 'react';
import { useTransactions } from '../hooks/useTransactions';
import TransactionItem from '../components/TransactionItem';
import FilterPanel, { TransactionFilters } from '../components/FilterPanel';
import { exportService } from '../services/exportService';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Fab,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  List,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import {
  Add as AddIcon,
  Download as DownloadIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';

function TransactionList() {
  const { transactions, loading, error, filters, applyFilters, refetch } = useTransactions();
  const navigate = useNavigate();
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleFilterChange = (newFilters: TransactionFilters) => {
    applyFilters(newFilters);
  };

  // T126: Data sensitivity warning dialog
  const handleExportClick = () => {
    setExportDialogOpen(true);
  };

  // T127-T129: Export with loading state
  const handleExportConfirm = async () => {
    try {
      setExporting(true);
      await exportService.exportToCSV(filters);
      setExportDialogOpen(false);
    } catch (err) {
      alert('Failed to export transactions. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const hasActiveFilters = Object.values(filters).some((value) => value);
  const filteredCount = transactions.length;

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Transactions
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your income and expenses
        </Typography>
      </Box>

      <FilterPanel onFilterChange={handleFilterChange} initialFilters={filters} />

      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          {hasActiveFilters && (
            <Chip
              label={`Showing ${filteredCount} transaction${filteredCount !== 1 ? 's' : ''}`}
              color="primary"
              variant="outlined"
            />
          )}
        </Box>
        
        {/* T125: Export to CSV button */}
        {transactions.length > 0 && (
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleExportClick}
          >
            Export to CSV
          </Button>
        )}
      </Box>

      {transactions.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                {hasActiveFilters ? 'No transactions match your filters' : 'No transactions yet'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {hasActiveFilters
                  ? 'Try adjusting your filter criteria or clear filters to see all transactions.'
                  : 'Create your first transaction to start tracking your finances!'}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent sx={{ p: 0 }}>
            <List sx={{ width: '100%' }}>
              {transactions.map((transaction, index) => (
                <Box key={transaction.id}>
                  <TransactionItem 
                    transaction={transaction} 
                    onUpdate={refetch}
                  />
                  {index < transactions.length - 1 && <Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}
                </Box>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      <Fab
        color="primary"
        aria-label="add transaction"
        onClick={() => navigate('/transactions/new')}
        sx={{
          position: 'fixed',
          bottom: 32,
          right: 32,
        }}
      >
        <AddIcon />
      </Fab>

      {/* T126: Data sensitivity warning dialog */}
      <Dialog
        open={exportDialogOpen}
        onClose={() => !exporting && setExportDialogOpen(false)}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon color="warning" />
          Data Sensitivity Warning
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            You are about to export your financial transaction data to a CSV file.
            This file will contain sensitive information including:
          </DialogContentText>
          <Box component="ul" sx={{ mt: 1, mb: 2 }}>
            <li>Transaction amounts</li>
            <li>Descriptions</li>
            <li>Categories</li>
            <li>Dates</li>
          </Box>
          <DialogContentText>
            Please ensure you store this file securely and do not share it with unauthorized parties.
            {hasActiveFilters && ' Only transactions matching your current filters will be exported.'}
          </DialogContentText>
          {/* T130: Show message for empty list (handled by button visibility) */}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialogOpen(false)} disabled={exporting}>
            Cancel
          </Button>
          <Button
            onClick={handleExportConfirm}
            variant="contained"
            disabled={exporting}
            startIcon={exporting ? <CircularProgress size={16} /> : <DownloadIcon />}
          >
            {exporting ? 'Exporting...' : 'I Understand, Export'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default TransactionList;
