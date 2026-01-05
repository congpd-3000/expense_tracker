import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalanceWallet as WalletIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import { useDashboard } from '../hooks/useDashboard';
import { DashboardPeriod } from '../services/dashboardService';
import { formatAmount } from '../utils/decimal';
import { formatDateDisplay } from '../utils/dateHelpers';

function Dashboard() {
  const { summary, loading, error, period, changePeriod } = useDashboard();

  const handlePeriodChange = (_: React.MouseEvent<HTMLElement>, newPeriod: DashboardPeriod | null) => {
    if (newPeriod !== null) {
      changePeriod(newPeriod);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!summary) {
    return null;
  }

  const netBalancePositive = parseFloat(summary.netBalance) >= 0;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {formatDateDisplay(summary.startDate)} - {formatDateDisplay(summary.endDate)}
          </Typography>
        </Box>

        {/* Period Selector */}
        <ToggleButtonGroup
          value={period}
          exclusive
          onChange={handlePeriodChange}
          aria-label="time period"
          size="small"
        >
          <ToggleButton value="day" aria-label="day">
            Today
          </ToggleButton>
          <ToggleButton value="week" aria-label="week">
            This Week
          </ToggleButton>
          <ToggleButton value="month" aria-label="month">
            This Month
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Total Income */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: 'success.light', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingUpIcon sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  Income
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                ${formatAmount(summary.totalIncome)}
              </Typography>
              <Typography variant="body2">
                {summary.incomeCount} transaction{summary.incomeCount !== 1 ? 's' : ''}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Total Expenses */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: 'error.light', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingDownIcon sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  Expenses
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                ${formatAmount(summary.totalExpenses)}
              </Typography>
              <Typography variant="body2">
                {summary.expenseCount} transaction{summary.expenseCount !== 1 ? 's' : ''}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Net Balance */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: netBalancePositive ? 'primary.main' : 'warning.main', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <WalletIcon sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  Net Balance
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                ${formatAmount(summary.netBalance)}
              </Typography>
              <Chip
                label={netBalancePositive ? 'Surplus' : 'Deficit'}
                size="small"
                sx={{ bgcolor: 'rgba(255,255,255,0.3)', color: 'white' }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Total Transactions */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ReceiptIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" component="div">
                  Transactions
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
                {summary.transactionCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total count
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* No Transactions Message */}
      {summary.transactionCount === 0 && (
        <Alert severity="info" sx={{ mt: 2 }}>
          No transactions for this period. Start by creating your first transaction!
        </Alert>
      )}

      {/* Insights Card */}
      {summary.transactionCount > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Financial Insights
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Average Transaction
                  </Typography>
                  <Typography variant="h6">
                    ${formatAmount((parseFloat(summary.totalIncome) + parseFloat(summary.totalExpenses)) / summary.transactionCount)}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Savings Rate
                  </Typography>
                  <Typography variant="h6">
                    {parseFloat(summary.totalIncome) > 0
                      ? `${((parseFloat(summary.netBalance) / parseFloat(summary.totalIncome)) * 100).toFixed(1)}%`
                      : 'N/A'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Expense Ratio
                  </Typography>
                  <Typography variant="h6">
                    {parseFloat(summary.totalIncome) > 0
                      ? `${((parseFloat(summary.totalExpenses) / parseFloat(summary.totalIncome)) * 100).toFixed(1)}%`
                      : 'N/A'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Container>
  );
}

export default Dashboard;
