import { useState, useEffect } from 'react';
import { DashboardSummary, DashboardPeriod, dashboardService } from '../services/dashboardService';

export const useDashboard = (initialPeriod: DashboardPeriod = 'month') => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<DashboardPeriod>(initialPeriod);

  const fetchSummary = async (selectedPeriod: DashboardPeriod) => {
    try {
      setLoading(true);
      setError(null);
      const data = await dashboardService.getSummary(selectedPeriod);
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard summary');
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary(period);
  }, [period]);

  const changePeriod = (newPeriod: DashboardPeriod) => {
    setPeriod(newPeriod);
  };

  const refetch = () => {
    fetchSummary(period);
  };

  return {
    summary,
    loading,
    error,
    period,
    changePeriod,
    refetch,
  };
};

export default useDashboard;
